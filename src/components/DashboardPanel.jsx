import React, { useEffect, useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts'
import { TrendingUp, Info, Sparkles, Settings2, Receipt, CheckCircle2, AlertTriangle, SplitSquareHorizontal } from 'lucide-react'
import { usePulse } from '../context/PulseContext.jsx'
import { HIGH_TICKET_THRESHOLD, MDR_RATES, PAYMENT_METHOD_META } from '../data/config.js'

const CHART_SHORT = {
  'Bank UPI': 'UPI',
  'RuPay Credit': 'RuPay',
  'Card / EMI': 'Card',
  'Split-Pay': 'Split'
}

function useNarrowScreen() {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const onChange = () => setNarrow(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return narrow
}

function buildMix(transactions, mode) {
  const filtered = transactions.filter((t) => t.billAmount > HIGH_TICKET_THRESHOLD && t.mode === mode)
  const total = filtered.length || 1
  const counts = { BANK_UPI: 0, RUPAY_CREDIT: 0, CARD_EMI: 0, SPLIT_PAY: 0 }
  filtered.forEach((t) => { counts[t.paymentMethod] = (counts[t.paymentMethod] || 0) + 1 })
  return Object.entries(counts).map(([method, count]) => ({
    name: PAYMENT_METHOD_META[method].name,
    value: Math.round((count / total) * 100)
  }))
}

export default function DashboardPanel() {
  const { transactions, rules, toggleRule, applySuggestedRule } = usePulse()
  const [showMdrInfo, setShowMdrInfo] = useState(false)
  const narrow = useNarrowScreen()

  const kpis = useMemo(() => {
    const highTicket = transactions.filter((t) => t.billAmount > HIGH_TICKET_THRESHOLD)
    const total = highTicket.length || 1
    const mixCounts = { BANK_UPI: 0, RUPAY_CREDIT: 0, CARD_EMI: 0, SPLIT_PAY: 0 }
    highTicket.forEach((t) => { mixCounts[t.paymentMethod] = (mixCounts[t.paymentMethod] || 0) + 1 })
    const upiShare = Math.round((mixCounts.BANK_UPI / total) * 100)
    const nonUpiShare = 100 - upiShare

    const recovered = transactions
      .filter((t) => t.status === 'Rescued via Split-Pay')
      .reduce((sum, t) => sum + t.billAmount, 0)

    const totalMdr = transactions.reduce((sum, t) => sum + (t.estimatedMdr || 0), 0)

    const baselineMdr = transactions.filter((t) => t.mode === 'baseline').reduce((s, t) => s + (t.estimatedMdr || 0), 0)
    const pulseposMdr = transactions.filter((t) => t.mode === 'pulsepos').reduce((s, t) => s + (t.estimatedMdr || 0), 0)

    const failedCount = transactions.filter((t) => t.status === 'Failed').length

    return { upiShare, nonUpiShare, recovered, totalMdr, baselineMdr, pulseposMdr, failedCount, highTicketCount: highTicket.length }
  }, [transactions])

  const chartData = useMemo(() => {
    const before = buildMix(transactions, 'baseline')
    const after = buildMix(transactions, 'pulsepos')
    const methods = ['Bank UPI', 'RuPay Credit', 'Card / EMI', 'Split-Pay']
    return methods.map((name) => ({
      name: narrow ? CHART_SHORT[name] : name,
      fullName: name,
      Before: before.find((b) => b.name === name)?.value || 0,
      After: after.find((a) => a.name === name)?.value || 0
    }))
  }, [transactions, narrow])

  const recommendations = useMemo(() => buildRecommendations(transactions, rules, kpis), [transactions, rules, kpis])

  return (
    <div className="space-y-4">
      <div data-tour="dashboard-kpis" className="bg-white rounded-2xl shadow-card border border-slate-200 p-4 sm:p-5">
        <h2 className="text-sm font-bold text-brand-deep mb-3 flex items-center gap-2">
          <TrendingUp size={16} className="shrink-0" /> Merchant Payment-Mix & Revenue Dashboard
        </h2>

        {/* KPI cards */}
        <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2 sm:gap-3 mb-4">
          <KpiCard label="High-Ticket UPI Share" value={`${kpis.upiShare}%`} sub={`${kpis.nonUpiShare}% on other rails`} />
          <KpiCard label="Recovered Checkout Value" value={`₹${kpis.recovered.toLocaleString('en-IN')}`} sub="via Split-Pay rescue" accent="success" />
          <KpiCard
            label="Est. Paytm Acquiring Revenue"
            value={`₹${kpis.totalMdr.toLocaleString('en-IN')}`}
            sub={<button onClick={() => setShowMdrInfo(!showMdrInfo)} className="text-brand-cyan flex items-center gap-0.5"><Info size={11} /> rate assumptions</button>}
            accent="brand"
          />
        </div>

        {showMdrInfo && (
          <div className="mb-4 text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-500 space-y-1">
            <p>Bank UPI: {MDR_RATES.BANK_UPI.label}</p>
            <p>RuPay Credit-on-UPI: {MDR_RATES.RUPAY_CREDIT.label} (range {MDR_RATES.RUPAY_CREDIT.range})</p>
            <p>Card / EMI: {MDR_RATES.CARD_EMI.label} (range {MDR_RATES.CARD_EMI.range})</p>
            <p className="italic">Baseline mode MDR so far: ₹{kpis.baselineMdr.toLocaleString('en-IN')} · After PulsePOS: ₹{kpis.pulseposMdr.toLocaleString('en-IN')}</p>
          </div>
        )}

        {/* Chart */}
        <div className="h-52 sm:h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 4, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="name" interval={0} tick={{ fontSize: 10, fill: '#64748B' }} />
              <YAxis width={36} tick={{ fontSize: 10, fill: '#64748B' }} unit="%" />
              <Tooltip formatter={(v) => `${v}%`} labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Before" fill="#94A3B8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="After" fill="#00BAF2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-[11px] text-slate-400 text-center mt-1">High-ticket (&gt;₹3,000) payment mix — Before vs After PulsePOS</p>
      </div>

      {/* Rules */}
      <div data-tour="dashboard-rules" className="bg-white rounded-2xl shadow-card border border-slate-200 p-4 sm:p-5">
        <h2 className="text-sm font-bold text-brand-deep mb-3 flex items-center gap-2">
          <Settings2 size={16} /> Active Rules & Toggles
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-green-50 text-brand-success border border-green-200 ml-1">Live</span>
        </h2>
        <div className="space-y-2">
          <RuleToggle label="High-Ticket Nudge (> ₹3,000)" checked={rules.highTicketNudge} onChange={() => toggleRule('highTicketNudge')} />
          <RuleToggle label="Auto Split-Pay on UPI Failure" checked={rules.autoSplitPay} onChange={() => toggleRule('autoSplitPay')} />
          <RuleToggle label="RuPay Credit / EMI Priority" checked={rules.rupayPriority} onChange={() => toggleRule('rupayPriority')} />
        </div>
      </div>

      {/* AI Revenue Advisor */}
      <div data-tour="dashboard-advisor" className="bg-white rounded-2xl shadow-card border border-slate-200 p-4 sm:p-5">
        <h2 className="text-sm font-bold text-brand-deep mb-3 flex items-center gap-2">
          <Sparkles size={16} /> AI Revenue Advisor
        </h2>
        <div className="space-y-2">
          {recommendations.length === 0 && (
            <p className="text-xs text-slate-400 italic">No new recommendations — current rule set looks well optimized for this transaction log.</p>
          )}
          {recommendations.map((r, i) => (
            <div key={i} className="border border-slate-200 rounded-xl p-3 bg-slate-50">
              <p className="text-xs text-slate-600 leading-snug">{r.text}</p>
              {r.ruleKey && !rules[r.ruleKey] && (
                <button
                  onClick={() => applySuggestedRule(r.ruleKey)}
                  className="mt-2 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-brand-navy text-white hover:bg-brand-deep"
                >
                  Apply Suggested Rule
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Transactions feed */}
      <div className="bg-white rounded-2xl shadow-card border border-slate-200 p-4 sm:p-5">
        <h2 className="text-sm font-bold text-brand-deep mb-3 flex items-center gap-2">
          <Receipt size={16} /> Recent Transactions
        </h2>
        <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
          {transactions.slice(0, 30).map((t) => (
            <TxRow key={t.id} t={t} />
          ))}
        </div>
      </div>
    </div>
  )
}

function KpiCard({ label, value, sub, accent }) {
  const color = accent === 'success' ? 'text-brand-success' : accent === 'brand' ? 'text-brand-cyan' : 'text-brand-deep'
  return (
    <div className="border border-slate-200 rounded-xl p-3 bg-brand-slate2 min-w-0">
      <p className="text-[11px] text-slate-400 leading-tight">{label}</p>
      <p className={`text-lg sm:text-xl font-bold animate-count break-words ${color}`}>{value}</p>
      <div className="text-[10px] text-slate-400 mt-0.5">{sub}</div>
    </div>
  )
}

function RuleToggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer select-none px-1">
      <span className="text-sm text-slate-600 leading-snug">{label}</span>
      <span
        onClick={onChange}
        className={`w-10 h-5.5 rounded-full relative transition-colors duration-200 ${checked ? 'bg-brand-cyan' : 'bg-slate-300'}`}
        style={{ width: 40, height: 22 }}
      >
        <span
          className="absolute top-0.5 bg-white rounded-full shadow transition-all duration-200"
          style={{ width: 18, height: 18, left: checked ? 20 : 2 }}
        />
      </span>
    </label>
  )
}

function TxRow({ t }) {
  const statusMeta = {
    'Completed': { color: 'text-brand-success', Icon: CheckCircle2 },
    'Rescued via Split-Pay': { color: 'text-brand-warn', Icon: SplitSquareHorizontal },
    'Failed': { color: 'text-brand-danger', Icon: AlertTriangle }
  }[t.status] || { color: 'text-slate-400', Icon: Receipt }

  const { color, Icon } = statusMeta

  return (
    <div className="flex items-start justify-between gap-2 text-xs border-b border-slate-100 py-2 last:border-0">
      <div className="flex items-start gap-2 min-w-0">
        <Icon size={14} className={`${color} mt-0.5 shrink-0`} />
        <div className="min-w-0">
          <p className="font-medium text-slate-700 truncate">{t.itemLabel} · ₹{t.billAmount.toLocaleString('en-IN')}</p>
          <p className="text-[10px] text-slate-400 leading-snug">
            {new Date(t.timestamp).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
            {' · '}{t.mode === 'pulsepos' ? 'After' : 'Before'}
            {t.fundingTag ? ` · ${t.fundingTag}` : ''}
          </p>
        </div>
      </div>
      <div className="text-right shrink-0 max-w-[42%]">
        <p className={`font-semibold leading-tight ${color}`}>{t.status}</p>
        <p className="text-[10px] text-slate-400">+₹{(t.estimatedMdr || 0).toLocaleString('en-IN')} MDR</p>
      </div>
    </div>
  )
}

function buildRecommendations(transactions, rules, kpis) {
  const recs = []

  if (kpis.failedCount > 0 && !rules.autoSplitPay) {
    const lostValue = transactions.filter((t) => t.status === 'Failed').reduce((s, t) => s + t.billAmount, 0)
    recs.push({
      text: `${kpis.failedCount} high-ticket checkout(s) hit a dead end with no recovery path, representing ₹${lostValue.toLocaleString('en-IN')} in stalled value. Enable Auto Split-Pay on UPI Failure to recover most of this on the next attempt.`,
      ruleKey: 'autoSplitPay'
    })
  }

  if (kpis.upiShare > 55 && !rules.highTicketNudge) {
    const estGain = Math.round(kpis.highTicketCount * 150)
    recs.push({
      text: `${kpis.upiShare}% of high-ticket volume is settling on zero-MDR Bank UPI. Enabling the High-Ticket Nudge could shift a meaningful share to RuPay Credit/EMI, adding an estimated ₹${estGain.toLocaleString('en-IN')} in acquiring revenue.`,
      ruleKey: 'highTicketNudge'
    })
  }

  if (!rules.rupayPriority && kpis.pulseposMdr > 0) {
    recs.push({
      text: `RuPay Credit currently isn't prioritized in nudge ordering. Turning on RuPay Credit / EMI Priority surfaces the subvention-funded option first, which tends to convert better on low-to-mid high-ticket bills.`,
      ruleKey: 'rupayPriority'
    })
  }

  return recs.slice(0, 4)
}
