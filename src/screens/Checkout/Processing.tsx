import { useEffect, useRef } from 'react'
import { Lamps } from '../../components/Lamps'
import { formatRupees } from '../../domain/money'
import type { Rupees } from '../../domain/types'
import type { PaymentDraft } from './paymentDraft'
import styles from './Processing.module.css'

function explain({ method, upiChoice, bank }: PaymentDraft, amount: string) {
  if (method === 'upi') return upiChoice === 'id' ? `Approve ${amount} in your UPI app.` : `Approve ${amount} in ${upiChoice}.`
  if (method === 'netbanking') return `Checking with ${bank}.`
  if (method === 'cod') return `Keep ${amount} ready for the delivery.`
  return 'Checking with your bank.'
}

export function Processing({ draft, payable }: { draft: PaymentDraft; payable: Rupees }) {
  // Everything behind this is inert, so move focus here for keyboard and screen reader users.
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => panel.current?.focus(), [])

  return (
    <div ref={panel} className={styles.overlay} role="status" tabIndex={-1}>
      <div className={styles.lamp}>
        <Lamps size={132} lit={4} />
      </div>
      <h2>{draft.method === 'cod' ? 'Placing your order' : 'Payment in progress'}</h2>
      <p>{explain(draft, formatRupees(payable))}</p>
      <p>Please don’t close or refresh this page.</p>
    </div>
  )
}
