import { Link } from 'react-router'
import { useBag } from '../store/useBag'
import { useBagSummary } from '../store/useBagSummary'
import { useCatalogue } from '../store/useCatalogue'
import { Icon } from './Icon'
import { Lamps } from './Lamps'
import styles from './Header.module.css'

const countLabel = (count: number) => `${count} ${count === 1 ? 'saree' : 'sarees'}`

export function Header() {
  const saved = useBag((state) => state.wishlist.length)
  const isReady = useCatalogue((state) => state.status === 'ready')
  const { itemCount } = useBagSummary().totals

  return (
    <header className={`${styles.header} on-ink`}>
      <Link to="/" className={styles.brand}>
        <Lamps size={38} />
        <span>
          <strong>PentaLamp</strong>
          <small>by Panchdeep Sarees</small>
        </span>
      </Link>
      <nav aria-label="Saved and bag">
        <Link to="/?saved=1" className={styles.action} aria-label={`Wishlist, ${countLabel(saved)}`}>
          <Icon name="heart" />
          {saved > 0 && <span className={styles.count}>{saved}</span>}
        </Link>
        <Link to="/bag" className={styles.action} aria-label={isReady ? `Bag, ${countLabel(itemCount)}` : 'Bag'}>
          <Icon name="bag" />
          {/* The key restarts the bump animation whenever the count changes. */}
          {itemCount > 0 && (
            <span key={itemCount} className={styles.count}>
              {itemCount}
            </span>
          )}
        </Link>
      </nav>
    </header>
  )
}
