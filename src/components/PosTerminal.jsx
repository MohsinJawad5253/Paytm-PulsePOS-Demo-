import React, { useState, useEffect } from 'react'
import {
  QrCode, CreditCard, AlertTriangle, CheckCircle2, Split, Radio,
  Volume2, VolumeX, ChevronDown, Receipt, Zap
} from 'lucide-react'
import { usePulse } from '../context/PulseContext.jsx'
import { CATEGORIES, HIGH_TICKET_THRESHOLD, getNudgeOptions } from '../data/config.js'

export default function PosTerminal() {
  const {
    mode, category, rules, billAmount, itemLabel, stage, setStage,
    simulateFailure, completePayment, recordFailure, resetCheckout,
    lastCompleted, soundEnabled, setSoundEnabled
  } = usePulse()

  const [showCardMenu, setShowCardMenu] = useState(false)
  const [upiLeg, setUpiLeg] = useState(0)
  const amount = Number(billAmount) || 0
  const isHighTicket = amount > HIGH_TICKET_THRESHOLD

  useEffect(() => {
    if (amount) setUpiLeg(Math.round(amount / 2))
  }, [amount, stage])

  const nudges = getNudgeOptions(category, rules)
  const creditLeg = amount - upiLeg

  return (
    <div data-tour="pos-terminal" className="bg-white rounded-2xl shadow-card border border-slate-200 overflow-hidden">
      {/* Terminal bezel header */}
      <div className="bg-brand-deep text-white px-4 sm:px-5 py-3 flex items-start sm:items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wide text-blue-200">Simulated Paytm Android POS</p>
          <p className="text-sm font-semibold truncate">{CATEGORIES[category].name}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className={`flex items-center gap-1.5 text-[10px] sm:text-xs font-semibold px-2 py-1 rounded-full ${mode === 'pulsepos' ? 'bg-brand-cyan text-white' : 'bg-white/15 text-blue-100'}`}>
            {mode === 'pulsepos' && <Radio size={12} className="pulse-dot" />}
            {mode === 'pulsepos' ? 'OTA Active' : 'Baseline'}
          </div>
          <button onClick={() => setSoundEnabled(!soundEnabled)} className="text-blue-200 hover:text-white p-1" title="Toggle Soundbox announcement" aria-label="Toggle Soundbox announcement">
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </div>

      {/* Screen area */}
      <div className="p-4 sm:p-5 min-h-[280px] sm:min-h-[420px] bg-brand-slate2">
        {!amount ? (
          <div className="h-80 flex flex-col items-center justify-center text-center text-slate-400 gap-2">
            <Receipt size={32} />
            <p className="text-sm">Select a preset or enter a custom bill amount above to begin a checkout.</p>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-2 mb-4">
              <div className="min-w-0">
                <p className="text-xs text-slate-400">Bill Amount</p>
                <p className="text-2xl sm:text-3xl font-bold text-brand-deep">₹{amount.toLocaleString('en-IN')}</p>
                <p className="text-sm text-slate-500 truncate">{itemLabel}</p>
              </div>
              {isHighTicket && (
                <span className="text-[11px] font-semibold px-2 py-1 rounded-full bg-amber-50 text-brand-warn border border-amber-200">High-Ticket</span>
              )}
            </div>

            {stage === 'idle' && (
              <CheckoutIdle
                mode={mode}
                isHighTicket={isHighTicket}
                rules={rules}
                showCardMenu={showCardMenu}
                setShowCardMenu={setShowCardMenu}
                onPayUpi={() => completePayment({ method: 'BANK_UPI' })}
                onPayCard={() => completePayment({ method: 'CARD_EMI', fundingTag: mode === 'pulsepos' ? 'Merchant Conversion Boost' : null })}
                onSimulateFailure={simulateFailure}
              />
            )}

            {stage === 'nudge' && (
              <NudgeScreen
                nudges={nudges}
                onPick={(n) => completePayment({ method: n.method, fundingTag: n.funding })}
                onSkip={() => setStage('idle')}
                onSimulateFailure={simulateFailure}
              />
            )}

            {stage === 'failure' && (
              <FailureDeadEnd
                onRetry={() => { recordFailure(); setStage('idle') }}
                onCancel={() => { recordFailure(); resetCheckout() }}
              />
            )}

            {stage === 'splitpay' && (
              <SplitPayRescue
                amount={amount}
                upiLeg={upiLeg}
                creditLeg={creditLeg}
                setUpiLeg={setUpiLeg}
                onComplete={() => completePayment({
                  method: 'SPLIT_PAY',
                  fundingTag: 'Bank/RuPay Subvention',
                  splitBreakdown: { upiLeg, creditLeg }
                })}
                onCancel={() => { recordFailure(); resetCheckout() }}
              />
            )}

            {stage === 'success' && lastCompleted && (
              <SuccessScreen tx={lastCompleted} onNew={resetCheckout} />
            )}
          </>
        )}
      </div>
    </div>
  )
}

function CheckoutIdle({ mode, isHighTicket, rules, showCardMenu, setShowCardMenu, onPayUpi, onPayCard, onSimulateFailure }) {
  return (
    <div className="space-y-3">
      {mode === 'pulsepos' && isHighTicket && !rules.highTicketNudge && (
        <p className="text-xs text-slate-400 italic">High-Ticket Nudge is currently disabled in Active Rules.</p>
      )}
      <button
        onClick={onPayUpi}
        className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-brand-cyan text-white font-semibold shadow-sm hover:brightness-110 transition-all"
      >
        <span className="flex items-center gap-2"><QrCode size={18} /> Pay via UPI / QR</span>
        <span className="text-xs font-normal opacity-80">0% MDR</span>
      </button>

      <div>
        <button
          onClick={() => setShowCardMenu(!showCardMenu)}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-slate-200 text-slate-500 text-sm hover:bg-slate-50"
        >
          <span className="flex items-center gap-2"><CreditCard size={15} /> Card / EMI options</span>
          <ChevronDown size={15} className={`transition-transform ${showCardMenu ? 'rotate-180' : ''}`} />
        </button>
        {showCardMenu && (
          <div className="mt-2 border border-slate-200 rounded-xl p-3 bg-white">
            <button onClick={onPayCard} className="w-full text-left text-sm px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700">
              Pay via Credit Card / EMI
            </button>
          </div>
        )}
      </div>

      <button
        data-tour="simulate-failure-btn"
        onClick={onSimulateFailure}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-dashed border-slate-300 text-slate-400 text-xs hover:border-brand-danger hover:text-brand-danger"
      >
        <AlertTriangle size={14} /> Simulate UPI Failure (Limit / Low Balance)
      </button>
    </div>
  )
}

function NudgeScreen({ nudges, onPick, onSkip, onSimulateFailure }) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-brand-navy flex items-center gap-1.5"><Zap size={14} /> PulsePOS Checkout Nudges</p>
      {nudges.map((n) => (
        <button
          key={n.method}
          onClick={() => onPick(n)}
          className="w-full text-left px-4 py-3 rounded-xl border-2 border-brand-cyan/30 bg-blue-50/50 hover:border-brand-cyan transition-all"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="font-semibold text-brand-deep text-sm min-w-0">{n.label}</span>
            <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-500">{n.funding}</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{n.detail}</p>
        </button>
      ))}
      <button onClick={onSkip} className="w-full text-center text-xs text-slate-400 hover:text-slate-600 py-1">
        Skip — use standard UPI / QR instead
      </button>
      <button
        data-tour="simulate-failure-btn"
        onClick={onSimulateFailure}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-dashed border-slate-300 text-slate-400 text-xs hover:border-brand-danger hover:text-brand-danger"
      >
        <AlertTriangle size={14} /> Simulate UPI Failure (Limit / Low Balance)
      </button>
    </div>
  )
}

function FailureDeadEnd({ onRetry, onCancel }) {
  return (
    <div className="text-center py-8">
      <div className="w-14 h-14 mx-auto rounded-full bg-red-50 flex items-center justify-center mb-3">
        <AlertTriangle size={26} className="text-brand-danger" />
      </div>
      <p className="font-semibold text-brand-danger">Payment Failed — Daily UPI Limit Exceeded</p>
      <p className="text-sm text-slate-500 mt-1 mb-5">No alternate payment path was offered. This checkout is at risk of being abandoned.</p>
      <div className="flex flex-col-reverse sm:flex-row justify-center gap-2 sm:gap-3">
        <button onClick={onRetry} className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50">Try Again</button>
        <button onClick={onCancel} className="px-4 py-2.5 rounded-lg bg-slate-700 text-white text-sm hover:bg-slate-800">Cancel Sale</button>
      </div>
    </div>
  )
}

function SplitPayRescue({ amount, upiLeg, creditLeg, setUpiLeg, onComplete, onCancel }) {
  const valid = upiLeg >= 0 && creditLeg >= 0 && upiLeg + creditLeg === amount
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-brand-navy font-semibold text-sm">
        <Split size={16} /> Failure-Rescue Router — Split-Pay Recovery
      </div>
      <p className="text-xs text-slate-500">UPI declined (limit / low balance). Complete this sale by splitting it across two payment legs instead.</p>

      <div className="grid grid-cols-2 gap-3">
        <div className="border border-slate-200 rounded-xl p-3">
          <p className="text-xs text-slate-400 mb-1">UPI Leg</p>
          <p className="text-lg font-bold text-brand-cyan">₹{upiLeg.toLocaleString('en-IN')}</p>
        </div>
        <div className="border border-slate-200 rounded-xl p-3">
          <p className="text-xs text-slate-400 mb-1">Credit / EMI Leg</p>
          <p className="text-lg font-bold text-brand-warn">₹{creditLeg.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={amount}
        value={upiLeg}
        onChange={(e) => setUpiLeg(Number(e.target.value))}
        className="w-full accent-brand-cyan"
      />
      <p className="text-[11px] text-slate-400 text-center">Drag to adjust the split. Both legs must add up to ₹{amount.toLocaleString('en-IN')}.</p>

      {!valid && <p className="text-xs text-brand-danger text-center font-medium">Legs do not add up to the bill amount.</p>}

      <div className="flex flex-col-reverse sm:flex-row justify-center gap-2 sm:gap-3 pt-1">
        <button onClick={onCancel} className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50">Cancel</button>
        <button
          disabled={!valid}
          onClick={onComplete}
          className="px-5 py-2.5 rounded-lg bg-brand-success text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110"
        >
          Complete Split Payment
        </button>
      </div>
    </div>
  )
}

function SuccessScreen({ tx, onNew }) {
  const statusColor = tx.status === 'Rescued via Split-Pay' ? 'text-brand-warn' : 'text-brand-success'
  return (
    <div className="text-center py-8">
      <div className="w-14 h-14 mx-auto rounded-full bg-green-50 flex items-center justify-center mb-3">
        <CheckCircle2 size={26} className="text-brand-success" />
      </div>
      <p className={`font-semibold ${statusColor}`}>{tx.status}</p>
      <p className="text-2xl font-bold text-brand-deep mt-1">₹{tx.billAmount.toLocaleString('en-IN')}</p>
      <p className="text-sm text-slate-500 mb-1">{tx.itemLabel}</p>
      {tx.fundingTag && (
        <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 mb-4 mt-1">{tx.fundingTag}</span>
      )}
      <p className="text-xs text-slate-400 mb-5">Estimated MDR impact: ₹{tx.estimatedMdr.toLocaleString('en-IN')}</p>
      <button onClick={onNew} className="px-5 py-2 rounded-lg bg-brand-navy text-white text-sm font-semibold hover:bg-brand-deep">
        Start New Bill
      </button>
    </div>
  )
}
