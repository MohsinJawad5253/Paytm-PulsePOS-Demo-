import React, { useState } from 'react'
import { RotateCcw, Smartphone, Stethoscope, Radio, Info, HelpCircle, GraduationCap } from 'lucide-react'
import { usePulse } from '../context/PulseContext.jsx'
import { CATEGORIES, PRESETS } from '../data/config.js'

export default function ScenarioBar({ onShowAbout, onShowDemo, onShowOnboarding }) {
  const { mode, setMode, category, setCategory, startCheckout, resetDemo, resetConfirm, setResetConfirm, billAmount, itemLabel } = usePulse()
  const [customAmount, setCustomAmount] = useState('')
  const [customItem, setCustomItem] = useState('')

  const modeBtn = 'min-h-[40px] px-2 sm:px-3 py-2 rounded-lg transition-all text-center leading-tight'
  const activeMode = 'bg-slate-500 text-white shadow-sm'
  const idleMode = 'text-slate-500 hover:text-slate-700'
  const catBtn = 'min-h-[40px] px-2 sm:px-3 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all text-center leading-tight'

  return (
    <div className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-card">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex flex-col gap-2.5 sm:gap-3">
        {/* Brand row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 shrink-0 rounded-lg bg-brand-cyan flex items-center justify-center text-white font-bold text-sm">P</div>
            <div className="min-w-0">
              <span className="text-base sm:text-lg font-bold text-brand-deep leading-none">Paytm PulsePOS</span>
              <span className="hidden md:inline ml-3 text-xs font-medium text-slate-400 italic">Paytm Karo. · India Kahe Paytm Karo</span>
            </div>
          </div>
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <span className="hidden sm:inline text-[11px] font-semibold px-2 py-1 rounded-full bg-brand-slate text-brand-navy border border-slate-200">
              Win the Merchant&apos;s Payment Mix
            </span>
            <button onClick={onShowOnboarding} className="text-slate-500 hover:text-brand-navy p-2 rounded-lg hover:bg-slate-100" title="Replay the guided walkthrough" aria-label="Replay the guided walkthrough">
              <GraduationCap size={18} />
            </button>
            <button onClick={onShowDemo} className="text-slate-500 hover:text-brand-navy p-2 rounded-lg hover:bg-slate-100" title="How to demo this" aria-label="How to demo this">
              <HelpCircle size={18} />
            </button>
            <button onClick={onShowAbout} className="text-slate-500 hover:text-brand-navy p-2 rounded-lg hover:bg-slate-100" title="About this prototype" aria-label="About this prototype">
              <Info size={18} />
            </button>
          </div>
        </div>

        {/* Mode + category */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-3">
          <div data-tour="scenario-switch" className="grid grid-cols-2 sm:flex rounded-xl bg-slate-100 p-1 text-xs sm:text-sm font-medium">
            <button
              onClick={() => setMode('baseline')}
              className={`${modeBtn} ${mode === 'baseline' ? activeMode : idleMode}`}
            >
              <span className="sm:hidden">Before</span>
              <span className="hidden sm:inline">Before PulsePOS (Baseline)</span>
            </button>
            <button
              onClick={() => setMode('pulsepos')}
              className={`${modeBtn} flex items-center justify-center gap-1.5 ${mode === 'pulsepos' ? 'bg-brand-cyan text-white shadow-sm' : idleMode}`}
            >
              {mode === 'pulsepos' && <Radio size={13} className="pulse-dot shrink-0" />}
              <span className="sm:hidden">After PulsePOS</span>
              <span className="hidden sm:inline">After PulsePOS (OTA Enabled)</span>
            </button>
          </div>

          <div data-tour="category-switch" className="grid grid-cols-2 sm:flex rounded-xl bg-slate-100 p-1 text-xs sm:text-sm font-medium">
            <button
              onClick={() => setCategory('electronics')}
              className={`${catBtn} ${category === 'electronics' ? 'bg-white text-brand-navy shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Smartphone size={14} className="shrink-0" />
              <span className="sm:hidden">Electronics</span>
              <span className="hidden sm:inline">{CATEGORIES.electronics.name}</span>
            </button>
            <button
              onClick={() => setCategory('clinic')}
              className={`${catBtn} ${category === 'clinic' ? 'bg-white text-brand-navy shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Stethoscope size={14} className="shrink-0" />
              <span className="sm:hidden">Clinic</span>
              <span className="hidden sm:inline">{CATEGORIES.clinic.name}</span>
            </button>
          </div>

          <div className="sm:ml-auto flex items-center">
            {!resetConfirm ? (
              <button
                onClick={() => setResetConfirm(true)}
                className="flex items-center justify-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-danger px-3 py-2 rounded-lg hover:bg-red-50 w-full sm:w-auto"
              >
                <RotateCcw size={14} /> Reset Demo Data
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-sm bg-red-50 border border-red-200 px-2 py-1.5 rounded-lg w-full sm:w-auto">
                <span className="text-red-700">Reset all demo data?</span>
                <button onClick={resetDemo} className="font-semibold text-red-700 hover:underline">Confirm</button>
                <button onClick={() => setResetConfirm(false)} className="text-slate-500 hover:underline">Cancel</button>
              </div>
            )}
          </div>
        </div>

        {/* Presets scroll; custom amount sits on its own row on a phone */}
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 -mx-3 px-3 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide shrink-0">Scenarios:</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                data-tour={`preset-${p.amount}`}
                onClick={() => { startCheckout(p.amount, p.item); setCustomAmount('') }}
                className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${
                  Number(billAmount) === p.amount && itemLabel === p.item
                    ? 'bg-brand-navy text-white border-brand-navy'
                    : 'bg-white text-slate-600 border-slate-300 hover:border-brand-cyan hover:text-brand-navy'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 w-full sm:w-auto sm:ml-1">
            <span className="text-xs text-slate-400 shrink-0">₹</span>
            <input
              type="number"
              min="0"
              inputMode="decimal"
              placeholder="Amount"
              aria-label="Custom amount"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              className="min-w-0 flex-1 sm:flex-none sm:w-32 text-sm border border-slate-300 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-brand-cyan/40 focus:border-brand-cyan"
            />
            <input
              type="text"
              placeholder="Item"
              aria-label="Item label"
              value={customItem}
              onChange={(e) => setCustomItem(e.target.value)}
              className="min-w-0 flex-1 sm:flex-none sm:w-28 text-sm border border-slate-300 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-brand-cyan/40 focus:border-brand-cyan"
            />
            <button
              disabled={!customAmount}
              onClick={() => startCheckout(customAmount, customItem || 'Custom Sale')}
              className="shrink-0 text-xs font-semibold px-3 py-2 rounded-lg bg-brand-navy text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-deep"
            >
              Load Bill
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
