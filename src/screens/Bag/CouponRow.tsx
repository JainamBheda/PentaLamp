import { Link } from 'react-router'
import { Icon } from '../../components/Icon'
import { texture } from '../../data/textures'
import { formatRupees } from '../../domain/money'
import type { Coupon, Rupees } from '../../domain/types'
import { useBag } from '../../store/useBag'
import styles from './CouponRow.module.css'

interface CouponRowProps {
  coupon: Coupon | null
  saving: Rupees
  pausedReason: string | null
}

export function CouponRow({ coupon, saving, pausedReason }: CouponRowProps) {
  const removeCoupon = useBag((state) => state.removeCoupon)

  if (!coupon) {
    return (
      <Link to="/coupons" className={styles.row}>
        <span className={styles.stub} style={texture('bandhani', 40)} />
        <span className={styles.text}>
          <strong>Apply a coupon</strong>
          <span>See what your bag qualifies for</span>
        </span>
        <Icon name="arrow" size={20} />
      </Link>
    )
  }

  return (
    <div className={styles.row} data-paused={pausedReason !== null || undefined}>
      <span className={styles.stub} style={texture('bandhani', 40)} />
      <div className={styles.text} role="status">
        <strong>{pausedReason ? `${coupon.code} is on hold` : `${coupon.code} applied`}</strong>
        <span>{pausedReason ? `${pausedReason}.` : `${formatRupees(saving)} off this bag`}</span>
        <Link to="/coupons">Change coupon</Link>
      </div>
      <button type="button" className="text-button" onClick={removeCoupon} aria-label={`Remove coupon ${coupon.code}`}>
        Remove
      </button>
    </div>
  )
}
