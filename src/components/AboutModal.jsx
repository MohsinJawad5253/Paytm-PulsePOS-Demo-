import React from 'react'
import { X } from 'lucide-react'

export default function AboutModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-xl max-w-md w-full p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
          <X size={18} />
        </button>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-brand-cyan flex items-center justify-center text-white font-bold text-sm">P</div>
          <h2 className="text-lg font-bold text-brand-deep">Paytm PulsePOS</h2>
        </div>
        <p className="text-xs text-slate-400 mb-4">Hackathon theme: Win the Merchant's Payment Mix</p>

        <p className="text-sm text-slate-600 mb-3">
          PulsePOS is an over-the-air intelligence layer for existing Paytm Android POS terminals. It nudges
          high-ticket checkouts toward subsidized payment rails, catches failed UPI payments with an
          automatic Split-Pay recovery flow instead of a dead end, and gives merchants a live view of how
          their payment mix shifts — along with the estimated acquiring revenue that shift creates.
        </p>

        <div className="border-t border-slate-100 pt-3 mt-3">
          <p className="text-xs font-semibold text-slate-500 mb-1">Team PayPro</p>
          <ul className="text-sm text-slate-600 space-y-0.5">
            <li>Mohsin Shabbir Jawadwala — Lead</li>
            <li>Atharva Sunil Gurav</li>
            <li>Prit Jain</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
