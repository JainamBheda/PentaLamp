import { formatRupees } from '../domain/money'
import type { Totals } from '../domain/types'
import styles from './Bill.module.css'

interface BillProps {
  totals: Totals
  couponCode?: string | null
  payableLabel?: string
}

/** The price breakdown. Bag, checkout and receipt all render this, so they always match. */
export function Bill({ totals, couponCode, payableLabel = 'Amount payable' }: BillProps) {
  return (
    <dl className={styles.bill}>
      <Row label={`Total MRP (${totals.itemCount} ${totals.itemCount === 1 ? 'saree' : 'sarees'})`} value={formatRupees(totals.mrp)} />
      <Row label="Discount on MRP" value={`−${formatRupees(totals.discount)}`} tone="saving" />
      <Row
        label={couponCode && totals.couponDiscount > 0 ? `Coupon ${couponCode}` : 'Coupon discount'}
        value={totals.couponDiscount > 0 ? `−${formatRupees(totals.couponDiscount)}` : formatRupees(0)}
        tone={totals.couponDiscount > 0 ? 'saving' : undefined}
      />
      <Row
        label="Delivery fee"
        value={totals.delivery > 0 ? formatRupees(totals.delivery) : 'Free'}
        tone={totals.delivery > 0 ? undefined : 'saving'}
      />
      <Row label={payableLabel} value={formatRupees(totals.payable)} tone="total" />
    </dl>
  )
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'saving' | 'total' }) {
  return (
    <div className={styles.row} data-tone={tone}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
