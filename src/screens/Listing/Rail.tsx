import { useState } from 'react'
import { WEAVES } from '../../data/weaves'
import type { Product, WeaveId } from '../../domain/types'
import styles from './Rail.module.css'

interface RailProps {
  products: Product[]
  open: WeaveId | null
  onOpen: (weave: WeaveId | null) => void
}

/** Sarees hanging from a brass rail, one per weave. It is also the category filter. */
export function Rail({ products, open, onOpen }: RailProps) {
  return (
    <ul className={styles.rail} aria-label="Shop by weave">
      {WEAVES.map(({ id, label }, index) => (
        <li key={id}>
          <HangingSaree
            weave={id}
            label={label}
            count={products.filter((product) => product.weave === id).length}
            isOpen={open === id}
            place={index}
            onClick={() => onOpen(open === id ? null : id)}
          />
        </li>
      ))}
    </ul>
  )
}

interface HangingSareeProps {
  weave: WeaveId
  label: string
  count: number
  isOpen: boolean
  place: number
  onClick: () => void
}

function HangingSaree({ weave, label, count, isOpen, place, onClick }: HangingSareeProps) {
  // The opened-out picture is only downloaded once someone reaches for this saree.
  const [isWanted, setIsWanted] = useState(false)
  const [isReady, setIsReady] = useState(false)

  return (
    <button
      type="button"
      className={styles.saree}
      style={{ animationDelay: `${place * 70}ms` }}
      aria-pressed={isOpen}
      data-ready={isReady}
      onPointerEnter={() => setIsWanted(true)}
      onFocus={() => setIsWanted(true)}
      onClick={onClick}
    >
      <span className={styles.drape}>
        <Cloth weave={weave} folds="gathered" />
        {(isWanted || isOpen) && <Cloth weave={weave} folds="opened" onLoad={() => setIsReady(true)} />}
      </span>
      <span className={styles.tag}>
        {label}
        {count > 0 && (
          <span className={styles.count}>
            {count} {count === 1 ? 'saree' : 'sarees'}
          </span>
        )}
      </span>
    </button>
  )
}

/** Real fabric, folded by scripts/hang_sarees.py. Phones get a shorter saree, not a squashed long one. */
function Cloth({ weave, folds, onLoad }: { weave: WeaveId; folds: 'gathered' | 'opened'; onLoad?: () => void }) {
  const file = (size: string) => `${import.meta.env.BASE_URL}drapes/${weave}-${size}-${folds}.webp`
  return (
    <picture>
      <source media="(min-width: 700px)" srcSet={file('long')} />
      <img className={styles[folds]} src={file('short')} alt="" onLoad={onLoad} />
    </picture>
  )
}
