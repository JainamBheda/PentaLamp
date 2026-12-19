import type { PricedLine, Rupees, Totals } from './types'

export const FREE_DELIVERY_ABOVE: Rupees = 999
export const DELIVERY_FEE: Rupees = 49
export const COD_LIMIT: Rupees = 5000

/**
 * The only place totals are worked out. Every screen shows this result.
 *
 * Delivery is judged on the subtotal before the coupon, so applying a coupon
 * can never take free delivery away.
 */
export function calculateTotals(lines: PricedLine[], couponSaving: Rupees): Totals {
  const sum = (value: (line: PricedLine) => number) => lines.reduce((total, line) => total + value(line), 0)

  const itemCount = sum((line) => line.quantity)
  const mrp = sum((line) => line.product.mrp * line.quantity)
  const subtotal = sum((line) => line.product.price * line.quantity)
  const discount = mrp - subtotal
  const couponDiscount = Math.min(couponSaving, subtotal)

  // "Above ₹999" is strict: at exactly ₹999 the shopper is ₹1 short.
  const isFree = itemCount === 0 || subtotal > FREE_DELIVERY_ABOVE
  const delivery = isFree ? 0 : DELIVERY_FEE

  return {
    itemCount,
    mrp,
    discount,
    subtotal,
    couponDiscount,
    delivery,
    payable: subtotal - couponDiscount + delivery,
    saved: discount + couponDiscount,
    toFreeDelivery: isFree ? 0 : FREE_DELIVERY_ABOVE + 1 - subtotal,
  }
}

export const canPayCash = (payable: Rupees) => payable < COD_LIMIT
