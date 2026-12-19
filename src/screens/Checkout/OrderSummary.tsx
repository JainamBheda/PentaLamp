import { useState } from 'react'
import { Bill } from '../../components/Bill'
import { Icon } from '../../components/Icon'
import { SareeImage } from '../../components/SareeImage'
import { describeBlouse } from '../../domain/bag'
import { formatRupees } from '../../domain/money'
import type { PricedLine, Totals } from '../../domain/types'
import styles from './OrderSummary.module.css'

interface OrderSummaryProps {
  lines: PricedLine[]
  totals: Totals
  couponCode?: string
  formId: string
  /** Why Pay is disabled, or empty when it is ready. */
  problem: string
  isCash: boolean
}

/** A side panel on desktop. On phones it docks above the footer and opens upwards. */
export function OrderSummary({ lines, totals, couponCode, formId, problem, isCash }: OrderSummaryProps) {
  const [isOpen, setIsOpen] = useState(false)
  const amount = formatRupees(totals.payable)

  return (
    <aside className={styles.summary} aria-label="Order summary" data-open={isOpen || undefined}>
      <div id="order-details" className={styles.details}>
        <h2>Your order</h2>
        <ul>
          {lines.map(({ product, blouse, quantity }) => (
            <li key={`${product.id} ${blouse}`}>
              <SareeImage product={product} sizes="56px" />
              <p>
                <strong>{product.name}</strong>
                <span>
                  {describeBlouse(blouse)}. Quantity {quantity}.
                </span>
              </p>
              <span>{formatRupees(product.price * quantity)}</span>
            </li>
          ))}
        </ul>
        <Bill totals={totals} couponCode={couponCode} />
      </div>

      <div className={styles.pay}>
        <button type="button" className={styles.toggle} aria-expanded={isOpen} aria-controls="order-details" onClick={() => setIsOpen(!isOpen)}>
          <strong>{amount}</strong>
          <span>{isOpen ? 'Hide bill' : 'View bill'}</span>
        </button>
        <button type="submit" form={formId} className="button" disabled={problem !== ''} aria-describedby="pay-hint">
          {isCash ? `Place order for ${amount}` : `Pay ${amount}`}
        </button>
        <p id="pay-hint" className={styles.hint} role="status">
          {problem}
        </p>
      </div>
      <p className={styles.demo}>
        <Icon name="lock" size={18} />
        Demo shop. No money moves, and card details are never sent or stored.
      </p>
    </aside>
  )
}
