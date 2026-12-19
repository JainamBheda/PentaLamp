import { useRef, useState } from 'react'
import { Icon } from '../../components/Icon'
import { SareeImage } from '../../components/SareeImage'
import { texture } from '../../data/textures'
import { formatRupees, percentOff } from '../../domain/money'
import type { Product } from '../../domain/types'
import styles from './ProductCard.module.css'

interface ProductCardProps {
  product: Product
  isSaved: boolean
  eager: boolean
  onChoose: () => void
  onToggleSaved: () => void
}

const SIZES = '(min-width: 1100px) 22vw, (min-width: 700px) 30vw, 46vw'

export function ProductCard({ product, isSaved, eager, onChoose, onToggleSaved }: ProductCardProps) {
  const photos = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState(0)

  // Swiping scrolls the strip by hand. Hovering with a mouse scrolls the same strip.
  const showSlide = (index: number) => {
    const strip = photos.current!
    strip.scrollTo({ left: strip.clientWidth * index, behavior: 'smooth' })
  }

  return (
    <article
      className={styles.card}
      onPointerEnter={(event) => event.pointerType === 'mouse' && showSlide(1)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && showSlide(0)}
    >
      <div className={styles.frame}>
        {/* The saree's name below is the real button. This click is a shortcut for a mouse or finger. */}
        <div
          ref={photos}
          className={styles.photos}
          tabIndex={-1}
          onClick={onChoose}
          onScroll={(event) => setSlide(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
        >
          <SareeImage product={product} sizes={SIZES} eager={eager} alt={`${product.name} saree in ${product.colour}`} />
          <SareeImage product={product} shot="b" sizes={SIZES} alt="" />
        </div>
        <span className={styles.dots} aria-hidden="true">
          <i data-on={slide === 0 || undefined} />
          <i data-on={slide === 1 || undefined} />
        </span>
        <button type="button" className={styles.save} aria-pressed={isSaved} aria-label={`Save ${product.name}`} onClick={onToggleSaved}>
          <Icon name="heart" filled={isSaved} />
        </button>
      </div>
      <div className={styles.border} style={texture(product.weave, 22)} />

      <p className={styles.brand}>{product.brand}</p>
      <h3>
        <button type="button" onClick={onChoose}>
          {product.name}
        </button>
      </h3>
      <p className={styles.price}>
        <span className="visually-hidden">Price </span>
        <strong>{formatRupees(product.price)}</strong> <span className="visually-hidden">MRP </span>
        <s>{formatRupees(product.mrp)}</s> <em>{percentOff(product.mrp, product.price)}% off</em>
      </p>
      <button type="button" className={styles.add} onClick={onChoose} aria-label={`Add to bag: ${product.name}`}>
        Add to bag
      </button>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className={styles.skeleton} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </div>
  )
}
