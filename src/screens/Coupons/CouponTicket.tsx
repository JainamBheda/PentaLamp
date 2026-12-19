import { Icon } from '../../components/Icon'
import { texture } from '../../data/textures'
import { hasExpired } from '../../domain/coupons'
import { formatRupees } from '../../domain/money'
import type { Coupon, Rupees } from '../../domain/types'
import { useToast } from '../../store/useToast'
import styles from './CouponTicket.module.css'

interface CouponTicketProps {
  coupon: Coupon
  saving?: Rupees
  isBest?: boolean
  isApplied?: boolean
  /** Why it can't be used. Only for unavailable coupons. */
  reason?: string
  onApply?: () => void
}

const formatExpiry = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

export function CouponTicket({ coupon, saving, isBest, isApplied, reason, onApply }: CouponTicketProps) {
  const showToast = useToast((state) => state.show)

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(coupon.code)
      showToast(`${coupon.code} copied.`)
    } catch {
      showToast(`Your browser blocked copying. The code is ${coupon.code}.`)
    }
  }

  return (
    <li className={styles.ticket} data-unavailable={reason !== undefined || undefined}>
      <div className={styles.stub} style={texture('bandhani', 44)}>
        <strong>{coupon.discount.kind === 'flat' ? formatRupees(coupon.discount.amount) : `${coupon.discount.percent}%`}</strong>
      </div>

      <div className={styles.body}>
        {isBest && <p className={styles.best}>Best offer</p>}
        <h3>{coupon.title}</h3>
        <p>{coupon.description}</p>

        <button type="button" className={styles.code} onClick={() => void copyCode()} aria-label={`Copy code ${coupon.code}`}>
          {coupon.code}
          <Icon name="copy" size={17} />
        </button>

        <p className={styles.facts}>
          Minimum order {formatRupees(coupon.minimumOrder)}. {hasExpired(coupon) ? 'Expired' : 'Valid till'} {formatExpiry(coupon.expiresAt)}.
        </p>

        {reason && <p className={styles.reason}>{reason}</p>}
        {onApply && (
          <button type="button" className="button" onClick={onApply} disabled={isApplied}>
            {isApplied ? 'Applied' : `Apply and save ${formatRupees(saving ?? 0)}`}
            <span className="visually-hidden"> with {coupon.code}</span>
          </button>
        )}

        <details>
          <summary>Terms</summary>
          <ul>
            {coupon.terms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </details>
      </div>
    </li>
  )
}
