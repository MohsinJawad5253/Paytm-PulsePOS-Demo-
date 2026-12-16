export const STORAGE_KEY = 'pulsepos_demo_v1'
export const ONBOARDING_KEY = 'pulsepos_onboarding_seen_v1'

export const HIGH_TICKET_THRESHOLD = 3000

// Illustrative, transparent acquiring-margin assumptions (mock, configurable).
export const MDR_RATES = {
  BANK_UPI: { rate: 0, label: '0% (Bank UPI)', range: '0%' },
  RUPAY_CREDIT: { rate: 0.003, label: '~0.30% (illustrative)', range: '0.20%–0.50%' },
  CARD_EMI: { rate: 0.011, label: '~1.10% (illustrative)', range: '0.8%–1.5%' }
}

export const PAYMENT_METHOD_META = {
  BANK_UPI: { name: 'Bank UPI', color: '#00BAF2' },
  RUPAY_CREDIT: { name: 'RuPay Credit', color: '#00338D' },
  CARD_EMI: { name: 'Card / EMI', color: '#F5A623' },
  SPLIT_PAY: { name: 'Split-Pay', color: '#0BA860' }
}

export const CATEGORIES = {
  electronics: { id: 'electronics', name: 'Consumer Electronics Store' },
  clinic: { id: 'clinic', name: 'Dental & Diagnostic Clinic' }
}

export const PRESETS = [
  { label: '₹650 Standard UPI', amount: 650, item: 'Mobile Accessories' },
  { label: '₹14,000 Dental Package', amount: 14000, item: 'Dental Package' },
  { label: '₹18,500 Smartphone Sale', amount: 18500, item: 'Smartphone' }
]

export function computeMdr(amount, method) {
  const rate = MDR_RATES[method]?.rate ?? 0
  return Math.round(amount * rate)
}

export function getNudgeOptions(category, rules) {
  const electronics = [
    {
      method: 'RUPAY_CREDIT',
      label: 'Pay via RuPay Credit',
      detail: '₹250 instant cashback at checkout',
      funding: 'Bank/RuPay Subvention'
    },
    {
      method: 'CARD_EMI',
      label: '3-Month Zero-Cost EMI',
      detail: 'No extra cost, split over 3 months',
      funding: 'Brand Promo'
    }
  ]
  const clinic = [
    {
      method: 'CARD_EMI',
      label: '3-Month Zero-Cost EMI',
      detail: 'No extra cost, split over 3 months',
      funding: 'Merchant Conversion Boost'
    },
    {
      method: 'RUPAY_CREDIT',
      label: 'Pay via RuPay Credit',
      detail: '₹150 instant cashback at checkout',
      funding: 'Bank/RuPay Subvention'
    }
  ]

  let options = category === 'clinic' ? clinic : electronics

  if (rules.rupayPriority) {
    options = [...options].sort((a, b) =>
      a.method === 'RUPAY_CREDIT' ? -1 : b.method === 'RUPAY_CREDIT' ? 1 : 0
    )
  }
  return options
}
