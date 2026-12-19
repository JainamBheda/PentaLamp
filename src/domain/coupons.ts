import { formatRupees } from './money'
import type { Coupon, PricedLine, Rupees, WeaveId } from './types'

export type CouponCheck =
  | { usable: true; saving: Rupees }
  | { usable: false; reason: string; /** How much more to spend, when that is all that is missing. */ shortBy?: Rupees }

const eligibleSubtotal = (coupon: Coupon, lines: PricedLine[]) =>
  lines
    .filter((line) => !coupon.weaves || coupon.weaves.includes(line.product.weave))
    .reduce((sum, line) => sum + line.product.price * line.quantity, 0)

const WEAVE_WORDS: Partial<Record<WeaveId, string>> = { bandhani: 'Bandhani', kanjivaram: 'Kanjivaram', banarasi: 'Banarasi' }
const joinWeaves = (weaves: WeaveId[]) => weaves.map((weave) => WEAVE_WORDS[weave] ?? weave).join(' or ')

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

export const hasExpired = (coupon: Coupon, now = new Date()) => new Date(coupon.expiresAt) <= now

export function checkCoupon(coupon: Coupon, lines: PricedLine[], now = new Date()): CouponCheck {
  if (hasExpired(coupon, now)) {
    return { usable: false, reason: `Expired on ${shortDate(coupon.expiresAt)}` }
  }

  const eligible = eligibleSubtotal(coupon, lines)
  const kind = coupon.weaves ? `${joinWeaves(coupon.weaves)} ` : ''

  if (coupon.weaves && eligible === 0) {
    return { usable: false, reason: `Add a ${kind}saree to unlock` }
  }
  if (eligible < coupon.minimumOrder) {
    const shortBy = coupon.minimumOrder - eligible
    return { usable: false, shortBy, reason: `Add ${formatRupees(shortBy)} more ${kind && `in ${kind}sarees `}to unlock` }
  }

  const { discount } = coupon
  const raw = discount.kind === 'flat' ? discount.amount : Math.floor((eligible * discount.percent) / 100)
  const cap = discount.kind === 'flat' ? discount.amount : discount.cap
  return { usable: true, saving: Math.min(raw, cap, eligible) }
}

export interface SortedCoupons {
  available: { coupon: Coupon; saving: Rupees }[]
  unavailable: { coupon: Coupon; reason: string }[]
}

/** Available coupons come biggest saving first, so the first one is the best offer. */
export function sortCoupons(coupons: Coupon[], lines: PricedLine[], now = new Date()): SortedCoupons {
  const available: SortedCoupons['available'] = []
  const unavailable: (SortedCoupons['unavailable'][number] & { shortBy: Rupees })[] = []

  for (const coupon of coupons) {
    const check = checkCoupon(coupon, lines, now)
    if (check.usable) available.push({ coupon, saving: check.saving })
    else unavailable.push({ coupon, reason: check.reason, shortBy: check.shortBy ?? Infinity })
  }

  available.sort((a, b) => b.saving - a.saving || a.coupon.minimumOrder - b.coupon.minimumOrder)
  unavailable.sort((a, b) => (a.shortBy === b.shortBy ? 0 : a.shortBy - b.shortBy))
  return { available, unavailable }
}

export type CodeResult = { ok: true; coupon: Coupon; saving: Rupees } | { ok: false; message: string }

/** Check a code the shopper typed, and say exactly what is wrong with it. */
export function redeemCode(input: string, coupons: Coupon[], lines: PricedLine[], now = new Date()): CodeResult {
  const code = input.trim().toUpperCase()
  if (!code) return { ok: false, message: 'Type a coupon code first.' }
  if (!/^[A-Z0-9]+$/.test(code)) return { ok: false, message: 'Codes only have letters and numbers. Check for spaces or symbols.' }

  const coupon = coupons.find((candidate) => candidate.code === code)
  if (!coupon) return { ok: false, message: `We don’t have a coupon called ${code}. Check the spelling, or pick one below.` }

  const check = checkCoupon(coupon, lines, now)
  if (!check.usable) return { ok: false, message: `${code} can’t be used. ${check.reason}.` }
  return { ok: true, coupon, saving: check.saving }
}
