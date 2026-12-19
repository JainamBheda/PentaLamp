import type { Rupees } from './types'

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** 12499 becomes "₹12,499" and 124999 becomes "₹1,24,999". */
export const formatRupees = (amount: Rupees) => rupees.format(amount)

export const percentOff = (mrp: Rupees, price: Rupees) => Math.round(((mrp - price) / mrp) * 100)
