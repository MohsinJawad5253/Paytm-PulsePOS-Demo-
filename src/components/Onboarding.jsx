import React, { useEffect, useMemo, useState, useRef, useCallback } from 'react'
import { ArrowRight, ArrowLeft, X, Sparkles } from 'lucide-react'
import { usePulse } from '../context/PulseContext.jsx'

/**
 * A guided, auto-playing simulation of the Before → After PulsePOS loop.
 * Each step can drive real app state (via PulseContext) so the person watches
 * the actual UI react, instead of looking at static screenshots or copy.
 */
export default function Onboarding({ onFinish }) {
  const pulse = usePulse()
  const { setMode, setCategory, startCheckout, simulateFailure, completePayment, resetDemo } = pulse

  const steps = useMemo(() => buildSteps({ setMode, setCategory, startCheckout, simulateFailure, completePayment, resetDemo }), [
    setMode, setCategory, startCheckout, simulateFailure, completePayment, resetDemo
  ])

  const [index, setIndex] = useState(0)
  const [rect, setRect] = useState(null)
  const ranRef = useRef(-1)

  const step = steps[index]

  // Run each step's onEnter exactly once, when we land on it.
  useEffect(() => {
    if (ranRef.current !== index) {
      ranRef.current = index
      step.onEnter?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  // Phone layout shows checkout and dashboard on separate tabs. Switch
  // before measuring so the spotlight can find the highlighted control.
  useEffect(() => {
    const target = step.target || ''
    if (target.startsWith('dashboard')) {
      window.dispatchEvent(new CustomEvent('pulsepos-mobile-view', { detail: 'dash' }))
    } else if (target === 'pos-terminal' || target === 'simulate-failure-btn') {
      window.dispatchEvent(new CustomEvent('pulsepos-mobile-view', { detail: 'pos' }))
    }
  }, [step.target, index])

  // Track the highlighted element's position, re-measuring as layout changes.
  useEffect(() => {
    function measure() {
      if (!step.target) {
        setRect(null)
        return
      }
      const el = document.querySelector(`[data-tour="${step.target}"]`)
      if (el) {
        const r = el.getBoundingClientRect()
        setRect({ top: r.top, left: r.left, width: r.width, height: r.height })
        el.scrollIntoView({ block: 'center', behavior: 'smooth' })
      } else {
        setRect(null)
      }
    }
    measure()
    const t = setInterval(measure, 250)
    window.addEventListener('resize', measure)
    return () => { clearInterval(t); window.removeEventListener('resize', measure) }
  }, [step.target, index])

  const finish = useCallback(() => {
    resetDemo()
    setMode('baseline')
    onFinish()
  }, [resetDemo, setMode, onFinish])

  const goNext = () => {
    if (index === steps.length - 1) finish()
    else setIndex((i) => i + 1)
  }
  const goBack = () => setIndex((i) => Math.max(0, i - 1))

  return (
    <>
      <Spotlight rect={rect} />
      <TooltipCard
        step={step}
        rect={rect}
        stepNumber={index + 1}
        totalSteps={steps.length}
        onNext={goNext}
        onBack={index > 0 ? goBack : null}
        onSkip={finish}
      />
    </>
  )
}

function Spotlight({ rect }) {
  if (!rect) {
    // No target for this step — just a soft full-screen dim, no cutout.
    return <div className="fixed inset-0 bg-slate-900/50 z-[60]" />
  }
  const pad = 8
  const top = rect.top - pad
  const left = rect.left - pad
  const width = rect.width + pad * 2
  const height = rect.height + pad * 2

  const strips = [
    { top: 0, left: 0, width: '100%', height: Math.max(top, 0) },
    { top: top + height, left: 0, width: '100%', height: `calc(100vh - ${top + height}px)` },
    { top, left: 0, width: Math.max(left, 0), height },
    { top, left: left + width, width: `calc(100vw - ${left + width}px)`, height }
  ]

  return (
    <>
      {strips.map((s, i) => (
        <div
          key={i}
          onClick={(e) => e.stopPropagation()}
          style={{ position: 'fixed', zIndex: 60, background: 'rgba(15,23,42,0.55)', ...s }}
        />
      ))}
      <div
        style={{
          position: 'fixed', zIndex: 61, top, left, width, height,
          border: '2px solid #00BAF2', borderRadius: 14, pointerEvents: 'none',
          boxShadow: '0 0 0 4px rgba(0,186,242,0.25)', transition: 'all 200ms ease'
        }}
      />
    </>
  )
}

function TooltipCard({ step, rect, stepNumber, totalSteps, onNext, onBack, onSkip }) {
  const style = useMemo(() => {
    const viewportW = window.innerWidth
    const viewportH = window.innerHeight
    const margin = 12
    const bottomChrome = viewportW < 1024 ? 64 : 0
    const cardWidth = Math.min(340, viewportW - margin * 2)

    if (!rect) {
      return {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%,-50%)',
        width: cardWidth,
        maxHeight: viewportH - bottomChrome - margin * 2,
        overflowY: 'auto'
      }
    }
    const spaceBelow = viewportH - bottomChrome - (rect.top + rect.height)
    const placeBelow = spaceBelow > 200 || rect.top < 180

    let left = rect.left + rect.width / 2 - cardWidth / 2
    left = Math.min(Math.max(left, margin), viewportW - cardWidth - margin)

    const top = placeBelow
      ? Math.min(rect.top + rect.height + margin, viewportH - bottomChrome - 160)
      : undefined
    const bottom = !placeBelow
      ? Math.max(viewportH - rect.top + margin, bottomChrome + margin)
      : undefined

    return { position: 'fixed', left, top, bottom, width: cardWidth }
  }, [rect])

  return (
    <div style={{ ...style, zIndex: 62 }} className="bg-white rounded-2xl shadow-xl border border-slate-200 p-4">
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <h3 className="text-sm font-bold text-brand-deep flex items-center gap-1.5">
          <Sparkles size={14} className="text-brand-cyan" /> {step.title}
        </h3>
        <button onClick={onSkip} className="text-slate-400 hover:text-slate-600 shrink-0"><X size={16} /></button>
      </div>
      <p className="text-xs text-slate-600 leading-relaxed mb-3">{step.body}</p>
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-slate-400">Step {stepNumber} of {totalSteps}</span>
        <div className="flex items-center gap-2">
          {onBack && (
            <button onClick={onBack} className="text-xs font-medium text-slate-500 hover:text-slate-700 flex items-center gap-1 px-2 py-1">
              <ArrowLeft size={13} /> Back
            </button>
          )}
          <button onClick={onNext} className="text-xs font-semibold text-white bg-brand-navy hover:bg-brand-deep px-3 py-1.5 rounded-lg flex items-center gap-1">
            {stepNumber === totalSteps ? 'Finish' : 'Next'} <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}

function buildSteps({ setMode, setCategory, startCheckout, simulateFailure, completePayment, resetDemo }) {
  return [
    {
      target: null,
      title: 'Welcome to Paytm PulsePOS',
      body: "This 90-second walkthrough shows a real high-ticket sale fail on the current baseline, then shows the exact same sale saved by PulsePOS — watch the terminal and the dashboard react live.",
      onEnter: () => { resetDemo(); setMode('baseline'); setCategory('electronics') }
    },
    {
      target: 'scenario-switch',
      title: 'Before vs. After',
      body: "This toggle switches the POS between its current baseline behavior and the PulsePOS-upgraded behavior. We're starting in Baseline mode.",
      onEnter: () => setMode('baseline')
    },
    {
      target: 'category-switch',
      title: 'Merchant category',
      body: "Nudges differ by category — electronics stores lean on RuPay cashback, clinics lean on Zero-Cost EMI. We'll use Electronics for this walkthrough.",
      onEnter: () => setCategory('electronics')
    },
    {
      target: 'preset-18500',
      title: 'Loading a high-ticket bill',
      body: "We're loading the ₹18,500 Smartphone Sale preset — well above the ₹3,000 high-ticket threshold where PulsePOS behavior kicks in.",
      onEnter: () => startCheckout(18500, 'Smartphone')
    },
    {
      target: 'pos-terminal',
      title: 'Standard checkout',
      body: "In Baseline mode, the terminal just shows a plain UPI/QR button. Card/EMI exists, but it's buried behind a menu — busy cashiers rarely open it.",
      onEnter: null
    },
    {
      target: 'simulate-failure-btn',
      title: 'A UPI payment fails',
      body: "Watch what happens when this ₹18,500 UPI payment is declined — a common real failure from a daily bank limit or low balance.",
      onEnter: () => simulateFailure()
    },
    {
      target: 'pos-terminal',
      title: 'Dead end',
      body: "There's no recovery option here — just Try Again or Cancel. In the real world, this is a lost sale.",
      onEnter: null
    },
    {
      target: 'scenario-switch',
      title: 'Now switch on PulsePOS',
      body: "Let's flip to After PulsePOS and replay the exact same ₹18,500 scenario, with the exact same failure.",
      onEnter: () => { setMode('pulsepos'); startCheckout(18500, 'Smartphone') }
    },
    {
      target: 'pos-terminal',
      title: 'Dynamic Checkout Nudges',
      body: "Because this bill is high-ticket, PulsePOS now surfaces RuPay Credit cashback and Zero-Cost EMI up front — each one tagged with who funds it.",
      onEnter: null
    },
    {
      target: 'simulate-failure-btn',
      title: 'The same failure happens again',
      body: "Let's trigger the exact same UPI decline again — this time, watch closely.",
      onEnter: () => simulateFailure()
    },
    {
      target: 'pos-terminal',
      title: 'Failure-Rescue Router',
      body: "Instead of a dead end, PulsePOS offers Split-Pay — splitting the bill across a UPI leg and a Credit/EMI leg to save the sale.",
      onEnter: null
    },
    {
      target: 'pos-terminal',
      title: 'Sale saved',
      body: "We're completing this Split-Pay transaction now. It records as 'Rescued via Split-Pay' instead of lost revenue.",
      onEnter: () => completePayment({
        method: 'SPLIT_PAY',
        fundingTag: 'Bank/RuPay Subvention',
        splitBreakdown: { upiLeg: 9000, creditLeg: 9500 }
      })
    },
    {
      target: 'dashboard-kpis',
      title: 'The dashboard updates live',
      body: "That one transaction already moved these numbers: high-ticket payment mix, Recovered Checkout Value, and estimated Paytm acquiring revenue.",
      onEnter: null
    },
    {
      target: 'dashboard-rules',
      title: 'Rules are live, not cosmetic',
      body: "Merchants can turn these on or off, and the terminal changes behavior immediately on the very next checkout.",
      onEnter: null
    },
    {
      target: 'dashboard-advisor',
      title: 'AI Revenue Advisor',
      body: "Based on the live transaction log, the advisor suggests concrete rule changes — click 'Apply Suggested Rule' any time to act on one instantly.",
      onEnter: null
    },
    {
      target: null,
      title: "You're ready",
      body: "That's the full loop. We'll reset the demo data back to a clean baseline now so you can explore freely — use Reset Demo Data any time, and the graduation-cap icon replays this walkthrough.",
      onEnter: null
    }
  ]
}
