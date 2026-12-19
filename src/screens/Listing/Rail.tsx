import type { CSSProperties } from 'react'
import { hang } from '../../data/drapes'
import { WEAVES } from '../../data/weaves'
import type { Product, WeaveId } from '../../domain/types'
import styles from './Rail.module.css'

interface RailProps {
  products: Product[]
  open: WeaveId | null
  onOpen: (weave: WeaveId | null) => void
}

const HANGING = WEAVES.map((weave) => ({ ...weave, ...hang(weave.id) }))

/** Sarees hanging from a brass rail, one per weave. It is also the category filter. */
export function Rail({ products, open, onOpen }: RailProps) {
  return (
    <ul className={styles.rail} aria-label="Shop by weave">
      {HANGING.map(({ id, label, body, pallu, tassels, edge, thread }, index) => {
        const count = products.filter((product) => product.weave === id).length
        return (
          <li key={id}>
            <button
              type="button"
              className={styles.saree}
              style={{ '--edge': edge, '--thread': thread, animationDelay: `${index * 70}ms` } as CSSProperties}
              aria-pressed={open === id}
              onClick={() => onOpen(open === id ? null : id)}
            >
              <span className={styles.drape}>
                <span className={styles.tassels} style={tassels} />
                <span className={styles.cloth} style={body}>
                  <span className={styles.pallu} style={pallu} />
                </span>
              </span>
              <span className={styles.tag}>
                {label}
                {count > 0 && <span className={styles.count}>{count} {count === 1 ? 'saree' : 'sarees'}</span>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
