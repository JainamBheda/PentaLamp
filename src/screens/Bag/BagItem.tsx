import { Icon } from '../../components/Icon'
import { SareeImage } from '../../components/SareeImage'
import { BLOUSES, describeBlouse, MAX_PER_LINE } from '../../domain/bag'
import { formatRupees, percentOff } from '../../domain/money'
import type { Blouse, PricedLine } from '../../domain/types'
import { useBag } from '../../store/useBag'
import styles from './BagItem.module.css'

interface BagItemProps {
  line: PricedLine
  onRemove: () => void
  onMoveToWishlist: () => void
}

export function BagItem({ line, onRemove, onMoveToWishlist }: BagItemProps) {
  const { product, blouse, quantity } = line
  const setQuantity = useBag((state) => state.setQuantity)
  const changeBlouse = useBag((state) => state.changeBlouse)

  return (
    <li className={styles.item}>
      <SareeImage product={product} sizes="120px" alt={`${product.name} saree`} />
      <div className={styles.details}>
        <h2>{product.name}</h2>
        <p className={styles.fabric}>
          {product.brand}, {product.fabric}
        </p>

        <label className={styles.blouse}>
          <span className="visually-hidden">Blouse piece for {product.name}</span>
          <select value={blouse} onChange={(event) => changeBlouse(line, event.target.value as Blouse)}>
            {BLOUSES.map(({ id }) => {
              const isSoldOut = product.soldOutBlouses.includes(id)
              return (
                <option key={id} value={id} disabled={isSoldOut}>
                  {describeBlouse(id)}
                  {isSoldOut && ' (sold out)'}
                </option>
              )
            })}
          </select>
          <Icon name="chevron" size={18} />
        </label>

        <div className={styles.row}>
          <div className={styles.stepper} role="group" aria-label={`Quantity of ${product.name}`}>
            <button type="button" aria-label="One less" disabled={quantity === 1} onClick={() => setQuantity(line, quantity - 1)}>
              <Icon name="minus" size={18} />
            </button>
            <output aria-live="polite">{quantity}</output>
            <button type="button" aria-label="One more" disabled={quantity === MAX_PER_LINE} onClick={() => setQuantity(line, quantity + 1)}>
              <Icon name="plus" size={18} />
            </button>
          </div>
          <p className={styles.price}>
            <strong>{formatRupees(product.price * quantity)}</strong> <s>{formatRupees(product.mrp * quantity)}</s>{' '}
            <em>{percentOff(product.mrp, product.price)}% off</em>
          </p>
        </div>
        {quantity === MAX_PER_LINE && <p className={styles.limit}>{MAX_PER_LINE} is the most we sell of one saree in an order.</p>}

        <div className={styles.actions}>
          <button type="button" className="text-button" onClick={onRemove} aria-label={`Remove ${product.name}`}>
            Remove
          </button>
          <button type="button" className="text-button" onClick={onMoveToWishlist}>
            Move to wishlist
            <span className="visually-hidden">: {product.name}</span>
          </button>
        </div>
      </div>
    </li>
  )
}
