import React from 'react'
import { X } from 'lucide-react'

const STEPS = [
  'Start in "Before PulsePOS" + Electronics category, use the ₹18,500 preset, then click "Simulate UPI Failure" — see the dead end.',
  'Switch to "After PulsePOS," load the same ₹18,500 preset, simulate the same failure — see the Split-Pay rescue screen instead.',
  'Complete a few more checkouts across both categories (try the ₹14,000 dental preset too) to populate the dashboard.',
  'Point out the Payment Mix chart shift, the Recovered Checkout Value KPI, and the Estimated Acquiring Revenue KPI.',
  'Open the AI Revenue Advisor and click "Apply Suggested Rule" live to show a rule change taking effect instantly.'
]

export default function DemoGuide({ onClose }) {
  return (
    <div className="fixed bottom-20 left-3 right-3 z-50 sm:left-auto sm:right-4 sm:w-96 lg:bottom-4 max-w-sm bg-white border border-slate-200 rounded-2xl shadow-xl p-4 max-h-[70vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-bold text-brand-deep">How to demo this in 60 seconds</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
      </div>
      <ol className="list-decimal list-inside text-xs text-slate-600 space-y-1.5">
        {STEPS.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    </div>
  )
}
