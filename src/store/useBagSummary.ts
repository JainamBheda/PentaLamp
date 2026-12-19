import { useMemo } from 'react'
import { COUPONS } from '../data/coupons'
import { priceLines } from '../domain/bag'
import { checkCoupon } from '../domain/coupons'
import { calculateTotals } from '../domain/pricing'
import { useBag } from './useBag'
import { useCatalogue } from './useCatalogue'

/**
 * Everything the screens show about the bag, derived from one place.
 *
 * If the bag changes and the chosen coupon stops qualifying, it is paused, not
 * dropped: it saves nothing, says why, and works again once the bag qualifies.
 */
export function useBagSummary() {
  const savedLines = useBag((state) => state.lines)
  const couponCode = useBag((state) => state.couponCode)
  const products = useCatalogue((state) => state.products)

  return useMemo(() => {
    const lines = priceLines(savedLines, products)
    const coupon = COUPONS.find((candidate) => candidate.code === couponCode) ?? null
    const check = coupon && checkCoupon(coupon, lines)
    const totals = calculateTotals(lines, check?.usable ? check.saving : 0)
    return {
      lines,
      totals,
      coupon,
      /** Set only while a chosen coupon is paused. */
      couponPausedReason: check && !check.usable ? check.reason : null,
    }
  }, [savedLines, couponCode, products])
}
