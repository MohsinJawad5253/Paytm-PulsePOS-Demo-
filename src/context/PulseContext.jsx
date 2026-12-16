import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { STORAGE_KEY, computeMdr, HIGH_TICKET_THRESHOLD } from '../data/config.js'
import { SEED_TRANSACTIONS, DEFAULT_RULES } from '../data/seed.js'

const PulseContext = createContext(null)

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) throw new Error('no-data')
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.transactions)) throw new Error('bad-data')
    return parsed
  } catch {
    return { transactions: SEED_TRANSACTIONS, rules: DEFAULT_RULES }
  }
}

export function PulseProvider({ children }) {
  const initial = useMemo(loadInitial, [])

  const [mode, setMode] = useState('baseline') // 'baseline' | 'pulsepos'
  const [category, setCategory] = useState('electronics')
  const [rules, setRules] = useState(initial.rules || DEFAULT_RULES)
  const [transactions, setTransactions] = useState(initial.transactions || SEED_TRANSACTIONS)
  const [soundEnabled, setSoundEnabled] = useState(true)

  // Checkout-local state (lives here so dashboard + terminal can both react)
  const [billAmount, setBillAmount] = useState('')
  const [itemLabel, setItemLabel] = useState('')
  const [stage, setStage] = useState('idle') // idle | nudge | failure | splitpay | success
  const [lastCompleted, setLastCompleted] = useState(null)
  const [resetConfirm, setResetConfirm] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ transactions, rules }))
    } catch {
      // storage unavailable (e.g. private mode) — fail silently, demo still works in-memory
    }
  }, [transactions, rules])

  const announce = useCallback((text) => {
    if (!soundEnabled) return
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        const utter = new SpeechSynthesisUtterance(text)
        utter.rate = 1
        window.speechSynthesis.cancel()
        window.speechSynthesis.speak(utter)
      }
    } catch {
      // unsupported browser — silent fallback
    }
  }, [soundEnabled])

  const toggleRule = useCallback((key) => {
    setRules((r) => ({ ...r, [key]: !r[key] }))
  }, [])

  const applySuggestedRule = useCallback((key) => {
    setRules((r) => ({ ...r, [key]: true }))
  }, [])

  const resetDemo = useCallback(() => {
    setTransactions(SEED_TRANSACTIONS)
    setRules(DEFAULT_RULES)
    setBillAmount('')
    setItemLabel('')
    setStage('idle')
    setLastCompleted(null)
    setResetConfirm(false)
  }, [])

  const startCheckout = useCallback((amount, label) => {
    setBillAmount(amount)
    setItemLabel(label)
    setLastCompleted(null)
    const numeric = Number(amount) || 0
    if (mode === 'pulsepos' && numeric > HIGH_TICKET_THRESHOLD && rules.highTicketNudge) {
      setStage('nudge')
    } else {
      setStage('idle')
    }
  }, [mode, rules.highTicketNudge])

  const simulateFailure = useCallback(() => {
    if (mode === 'pulsepos' && rules.autoSplitPay) {
      setStage('splitpay')
    } else {
      setStage('failure')
    }
  }, [mode, rules.autoSplitPay])

  const addTransaction = useCallback((tx) => {
    setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, timestamp: Date.now() }, ...prev])
  }, [])

  const completePayment = useCallback(({ method, fundingTag = null, splitBreakdown = null, amountOverride = null }) => {
    const amount = amountOverride ?? (Number(billAmount) || 0)
    const mdr = method === 'SPLIT_PAY' && splitBreakdown
      ? computeMdr(splitBreakdown.creditLeg, 'CARD_EMI')
      : computeMdr(amount, method)

    const status = splitBreakdown ? 'Rescued via Split-Pay' : 'Completed'

    const record = {
      merchantCategory: category,
      mode,
      billAmount: amount,
      itemLabel: itemLabel || 'Walk-in Sale',
      paymentMethod: method,
      status,
      fundingTag,
      splitBreakdown,
      estimatedMdr: mdr
    }
    addTransaction(record)
    setLastCompleted(record)
    setStage('success')

    const methodName = { BANK_UPI: 'Bank UPI', RUPAY_CREDIT: 'RuPay Credit', CARD_EMI: 'Card EMI', SPLIT_PAY: 'Split-Pay' }[method] || method
    announce(`Payment of rupees ${amount} received via ${methodName}`)
  }, [billAmount, itemLabel, category, mode, addTransaction, announce])

  const recordFailure = useCallback(() => {
    addTransaction({
      merchantCategory: category,
      mode,
      billAmount: Number(billAmount) || 0,
      itemLabel: itemLabel || 'Walk-in Sale',
      paymentMethod: 'BANK_UPI',
      status: 'Failed',
      fundingTag: null,
      splitBreakdown: null,
      estimatedMdr: 0
    })
  }, [billAmount, itemLabel, category, mode, addTransaction])

  const resetCheckout = useCallback(() => {
    setBillAmount('')
    setItemLabel('')
    setStage('idle')
    setLastCompleted(null)
  }, [])

  // Clean in-progress checkout whenever mode or category changes mid-flow
  useEffect(() => {
    resetCheckout()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, category])

  const value = {
    mode, setMode,
    category, setCategory,
    rules, toggleRule, applySuggestedRule,
    transactions, addTransaction,
    soundEnabled, setSoundEnabled,
    billAmount, setBillAmount,
    itemLabel, setItemLabel,
    stage, setStage,
    lastCompleted,
    startCheckout, simulateFailure, completePayment, recordFailure, resetCheckout,
    resetDemo, resetConfirm, setResetConfirm
  }

  return <PulseContext.Provider value={value}>{children}</PulseContext.Provider>
}

export function usePulse() {
  const ctx = useContext(PulseContext)
  if (!ctx) throw new Error('usePulse must be used within PulseProvider')
  return ctx
}
