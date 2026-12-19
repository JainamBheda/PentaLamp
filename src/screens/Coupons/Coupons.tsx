import { Link, useNavigate } from 'react-router'
import { StepTitle } from '../../components/StepTitle'
import { COUPONS } from '../../data/coupons'
import { sortCoupons } from '../../domain/coupons'
import { formatRupees } from '../../domain/money'
import type { Coupon, Rupees } from '../../domain/types'
import { useBag } from '../../store/useBag'
import { useBagSummary } from '../../store/useBagSummary'
import { useToast } from '../../store/useToast'
import { CodeForm } from './CodeForm'
import { CouponTicket } from './CouponTicket'
import styles from './Coupons.module.css'

export function Coupons() {
  const { lines, totals, coupon: applied } = useBagSummary()
  const applyCoupon = useBag((state) => state.applyCoupon)
  const showToast = useToast((state) => state.show)
  const navigate = useNavigate()
  const { available, unavailable } = sortCoupons(COUPONS, lines)

  function apply(coupon: Coupon, saving: Rupees) {
    applyCoupon(coupon.code)
    showToast(`${coupon.code} applied. You save ${formatRupees(saving)} more.`)
    void navigate('/bag')
  }

  return (
    <div className={styles.page}>
      <title>Coupons | PentaLamp</title>
      <StepTitle step={3} title="Coupons">
        {lines.length > 0 ? `Your bag is ${formatRupees(totals.subtotal)} before coupons` : 'Your bag is empty, so nothing is unlocked yet'}
      </StepTitle>

      <CodeForm lines={lines} onApply={apply} />

      <section className={styles.group} aria-labelledby="available">
        <h2 id="available">Available</h2>
        {available.length === 0 && (
          <p className={styles.none}>
            No coupon fits this bag yet. The ones below show what’s missing. <Link to="/">Add a saree</Link>
          </p>
        )}
        <ul>
          {available.map(({ coupon, saving }, index) => (
            <CouponTicket
              key={coupon.code}
              coupon={coupon}
              saving={saving}
              isBest={index === 0}
              isApplied={applied?.code === coupon.code}
              onApply={() => apply(coupon, saving)}
            />
          ))}
        </ul>
      </section>

      <section className={styles.group} aria-labelledby="unavailable">
        <h2 id="unavailable">Unavailable</h2>
        <ul>
          {unavailable.map(({ coupon, reason }) => (
            <CouponTicket key={coupon.code} coupon={coupon} reason={reason} />
          ))}
        </ul>
      </section>

      <Link to="/bag" className={styles.back}>
        Back to bag
      </Link>
    </div>
  )
}
