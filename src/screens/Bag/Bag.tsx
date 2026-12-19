import { Link } from 'react-router'
import { Bill } from '../../components/Bill'
import { EmptyState } from '../../components/EmptyState'
import { Icon } from '../../components/Icon'
import { StepTitle } from '../../components/StepTitle'
import { describeBlouse, isSameLine } from '../../domain/bag'
import { formatRupees } from '../../domain/money'
import type { PricedLine } from '../../domain/types'
import { useBag } from '../../store/useBag'
import { useBagSummary } from '../../store/useBagSummary'
import { useToast } from '../../store/useToast'
import { BagItem } from './BagItem'
import { CouponRow } from './CouponRow'
import { DeliveryProgress } from './DeliveryProgress'
import styles from './Bag.module.css'

export function Bag() {
  const { lines, totals, coupon, couponPausedReason } = useBagSummary()
  const { wishlist, remove, restore, toggleWishlist } = useBag()
  const showToast = useToast((state) => state.show)

  function removeLine(line: PricedLine) {
    const index = lines.findIndex((other) => isSameLine(other, line))
    remove(line)
    showToast(`${line.product.name} removed.`, { label: 'Undo', run: () => restore(line, index) })
  }

  function moveToWishlist(line: PricedLine) {
    const index = lines.findIndex((other) => isSameLine(other, line))
    const wasSaved = wishlist.includes(line.productId)
    remove(line)
    if (!wasSaved) toggleWishlist(line.productId)
    showToast(`${line.product.name} moved to your wishlist.`, {
      label: 'Undo',
      run: () => {
        restore(line, index)
        if (!wasSaved) toggleWishlist(line.productId)
      },
    })
  }

  if (lines.length === 0) {
    return (
      <>
        <title>Your bag is empty | PentaLamp</title>
        <EmptyState
          as="h1"
          title="Your bag is empty"
          action={
            <Link to="/" className="button">
              Back to the shelf
            </Link>
          }
        >
          All five lamps are waiting. Choose a saree and the first one lights up.
        </EmptyState>
      </>
    )
  }

  return (
    <div className={styles.page}>
      <title>Your bag | PentaLamp</title>
      <StepTitle step={2} title="Your bag">
        {totals.itemCount} {totals.itemCount === 1 ? 'saree' : 'sarees'}
      </StepTitle>

      <div className={styles.columns}>
        <section aria-label="Sarees in your bag">
          <DeliveryProgress totals={totals} />
          <ul>
            {lines.map((line) => (
              <BagItem
                key={`${line.productId} ${describeBlouse(line.blouse)}`}
                line={line}
                onRemove={() => removeLine(line)}
                onMoveToWishlist={() => moveToWishlist(line)}
              />
            ))}
          </ul>
        </section>

        <section className={styles.summary} aria-label="Price details">
          <CouponRow coupon={coupon} saving={totals.couponDiscount} pausedReason={couponPausedReason} />
          <Bill totals={totals} couponCode={coupon?.code} />
          <p className={styles.saving}>You’re saving {formatRupees(totals.saved)} on this bag</p>
          <div className={styles.pay}>
            <p>
              <span>To pay</span>
              <strong>{formatRupees(totals.payable)}</strong>
            </p>
            <Link to="/checkout" className="button">
              Go to checkout
              <Icon name="arrow" size={20} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
