import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Bill } from '../../components/Bill'
import { EmptyState } from '../../components/EmptyState'
import { Icon } from '../../components/Icon'
import { Lamps } from '../../components/Lamps'
import { SareeImage } from '../../components/SareeImage'
import { describeBlouse } from '../../domain/bag'
import { formatDay } from '../../domain/delivery'
import { formatRupees } from '../../domain/money'
import { formatPlacedAt } from '../../domain/order'
import type { Order } from '../../domain/types'
import { useBag } from '../../store/useBag'
import { useCheckout } from '../../store/useCheckout'
import { useToast } from '../../store/useToast'
import { downloadFile, drawReceipt } from './receipt'
import styles from './Success.module.css'

export function Success() {
  const order = useCheckout((state) => state.lastOrder)
  if (order) return <Receipt order={order} />

  return (
    <EmptyState
      as="h1"
      title="No order here yet"
      action={
        <Link to="/" className="button">
          See all sarees
        </Link>
      }
    >
      Once you place an order, its receipt will be on this page.
    </EmptyState>
  )
}

function Receipt({ order }: { order: Order }) {
  const clearBag = useBag((state) => state.clear)
  const showToast = useToast((state) => state.show)
  const navigate = useNavigate()
  const { totals, address, slot, isCashOnDelivery } = order
  const amountLabel = isCashOnDelivery ? 'To pay on delivery' : 'Amount paid'

  // Paying already emptied the bag. Clearing again covers anything added since in another tab.
  function continueShopping() {
    clearBag()
    void navigate('/')
  }

  async function saveReceipt(mode: 'download' | 'share') {
    try {
      const file = await drawReceipt(order)
      if (mode === 'share' && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `PentaLamp order ${order.id}` })
      } else {
        downloadFile(file)
        showToast('Receipt saved to your downloads.')
      }
    } catch (error) {
      // Closing the share panel counts as an error to the browser, but not to the shopper.
      if (error instanceof DOMException && error.name === 'AbortError') return
      showToast('The receipt couldn’t be saved. A screenshot of this page works too.')
    }
  }

  return (
    <>
      <title>Order placed | PentaLamp</title>
      <section className={`${styles.hero} on-ink`}>
        <Lamps size={176} animate />
        <h1>Order placed</h1>
        <p>
          All five lamps are lit. Your {totals.itemCount === 1 ? 'saree arrives' : 'sarees arrive'} on{' '}
          <strong>{formatDay(slot.date, { weekday: 'long', day: 'numeric', month: 'long' })}</strong>, {slot.window}.
        </p>
        <div className={styles.actions}>
          <button type="button" className="button" onClick={continueShopping}>
            Continue shopping
          </button>
          <button type="button" className="button button--outline" onClick={() => void saveReceipt('download')}>
            <Icon name="download" size={20} />
            Download receipt
          </button>
          <button type="button" className="button button--outline" onClick={() => void saveReceipt('share')}>
            <Icon name="share" size={20} />
            Share
          </button>
        </div>
      </section>
      <div className="temple-border" />

      <div className={styles.receipt}>
        <section aria-label="Order details">
          <dl className={styles.facts}>
            <Fact label="Order ID">{order.id}</Fact>
            <Fact label={amountLabel}>{formatRupees(totals.payable)}</Fact>
            <Fact label="Payment method">{order.paidWith}</Fact>
            <Fact label="Date and time">{formatPlacedAt(order.placedAt)}</Fact>
            <Fact label="Estimated delivery">
              {formatDay(slot.date)}, {slot.window}
            </Fact>
            <Fact label="Delivering to">
              {address.name}, {address.line}, {address.city} {address.pincode}
            </Fact>
          </dl>
        </section>

        <section aria-labelledby="order-items">
          <h2 id="order-items">What’s coming</h2>
          <ul className={styles.items}>
            {order.lines.map(({ product, blouse, quantity }) => (
              <li key={`${product.id} ${blouse}`}>
                <SareeImage product={product} sizes="72px" />
                <p>
                  <strong>{product.name}</strong>
                  <span>{describeBlouse(blouse)}</span>
                  <span>Quantity {quantity}</span>
                </p>
                <span>{formatRupees(product.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <Bill totals={totals} couponCode={order.couponCode} payableLabel={amountLabel} />
        </section>
      </div>
    </>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
