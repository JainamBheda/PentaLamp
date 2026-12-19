import { formatRupees } from '../../domain/money'
import { FREE_DELIVERY_ABOVE } from '../../domain/pricing'
import type { Totals } from '../../domain/types'
import styles from './DeliveryProgress.module.css'

export function DeliveryProgress({ totals }: { totals: Totals }) {
  const isFree = totals.toFreeDelivery === 0
  const progress = isFree ? 100 : (totals.subtotal / FREE_DELIVERY_ABOVE) * 100
  return (
    <div className={styles.progress} data-free={isFree || undefined}>
      <p role="status">{isFree ? 'Delivery is free on this bag.' : `Add ${formatRupees(totals.toFreeDelivery)} more for free delivery`}</p>
      <div aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}
