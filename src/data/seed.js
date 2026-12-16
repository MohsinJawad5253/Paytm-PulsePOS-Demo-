import { computeMdr } from './config.js'

// Fixed base timestamp so seed data is 100% deterministic across resets.
const BASE = new Date('2026-12-10T09:00:00').getTime()
const HOUR = 60 * 60 * 1000

function tx(offsetHours, fields) {
  const base = {
    id: `seed-${offsetHours}`,
    timestamp: BASE + offsetHours * HOUR,
    fundingTag: null,
    splitBreakdown: null
  }
  const merged = { ...base, ...fields }
  if (merged.estimatedMdr === undefined) {
    merged.estimatedMdr = computeMdr(merged.billAmount, merged.paymentMethod)
  }
  return merged
}

export const SEED_TRANSACTIONS = [
  tx(0, { merchantCategory: 'electronics', mode: 'baseline', billAmount: 650, itemLabel: 'Mobile Accessories', paymentMethod: 'BANK_UPI', status: 'Completed' }),
  tx(2, { merchantCategory: 'electronics', mode: 'baseline', billAmount: 18500, itemLabel: 'Smartphone', paymentMethod: 'BANK_UPI', status: 'Completed' }),
  tx(4, { merchantCategory: 'electronics', mode: 'baseline', billAmount: 21000, itemLabel: 'Laptop', paymentMethod: 'BANK_UPI', status: 'Failed' }),
  tx(6, { merchantCategory: 'clinic', mode: 'baseline', billAmount: 14000, itemLabel: 'Dental Package', paymentMethod: 'BANK_UPI', status: 'Completed' }),
  tx(8, { merchantCategory: 'clinic', mode: 'baseline', billAmount: 9500, itemLabel: 'Diagnostic Panel', paymentMethod: 'BANK_UPI', status: 'Failed' }),
  tx(10, { merchantCategory: 'electronics', mode: 'baseline', billAmount: 650, itemLabel: 'Charger & Case', paymentMethod: 'BANK_UPI', status: 'Completed' }),
  tx(14, { merchantCategory: 'electronics', mode: 'pulsepos', billAmount: 18500, itemLabel: 'Smartphone', paymentMethod: 'RUPAY_CREDIT', status: 'Completed', fundingTag: 'Bank/RuPay Subvention' }),
  tx(16, { merchantCategory: 'clinic', mode: 'pulsepos', billAmount: 14000, itemLabel: 'Dental Package', paymentMethod: 'CARD_EMI', status: 'Completed', fundingTag: 'Merchant Conversion Boost' }),
  tx(18, { merchantCategory: 'electronics', mode: 'pulsepos', billAmount: 21000, itemLabel: 'Laptop', paymentMethod: 'SPLIT_PAY', status: 'Rescued via Split-Pay', fundingTag: 'Bank/RuPay Subvention', splitBreakdown: { upiLeg: 11000, creditLeg: 10000 }, estimatedMdr: computeMdr(10000, 'CARD_EMI') }),
  tx(20, { merchantCategory: 'clinic', mode: 'pulsepos', billAmount: 9500, itemLabel: 'Diagnostic Panel', paymentMethod: 'SPLIT_PAY', status: 'Rescued via Split-Pay', fundingTag: 'Merchant Conversion Boost', splitBreakdown: { upiLeg: 5000, creditLeg: 4500 }, estimatedMdr: computeMdr(4500, 'CARD_EMI') }),
  tx(22, { merchantCategory: 'electronics', mode: 'pulsepos', billAmount: 650, itemLabel: 'Earphones', paymentMethod: 'BANK_UPI', status: 'Completed' }),
  tx(24, { merchantCategory: 'clinic', mode: 'pulsepos', billAmount: 14000, itemLabel: 'Dental Package', paymentMethod: 'RUPAY_CREDIT', status: 'Completed', fundingTag: 'Bank/RuPay Subvention' })
]

export const DEFAULT_RULES = {
  highTicketNudge: true,
  autoSplitPay: true,
  rupayPriority: false
}
