import { texture } from '../../data/textures'
import { WEAVES } from '../../data/weaves'
import type { Product, WeaveId } from '../../domain/types'
import styles from './Shelf.module.css'

interface ShelfProps {
  products: Product[]
  open: WeaveId | null
  onOpen: (weave: WeaveId | null) => void
}

/** A stack of folded sarees, one per weave. It is also the category filter. */
export function Shelf({ products, open, onOpen }: ShelfProps) {
  return (
    <ul className={styles.shelf} aria-label="Shop by weave">
      {WEAVES.map(({ id, label }, index) => {
        const count = products.filter((product) => product.weave === id).length
        return (
          <li key={id} style={{ animationDelay: `${index * 60}ms` }}>
            <button type="button" className={styles.fold} style={texture(id)} aria-pressed={open === id} onClick={() => onOpen(open === id ? null : id)}>
              <span className={styles.tag}>
                {label}
                {count > 0 && (
                  <span className={styles.count}>
                    {count}
                    <span className="visually-hidden"> sarees</span>
                  </span>
                )}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
