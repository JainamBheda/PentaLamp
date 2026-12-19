import { BLOUSES } from '../domain/bag'
import type { Blouse, Product } from '../domain/types'
import styles from './BlousePicker.module.css'

interface BlousePickerProps {
  product: Product
  value: Blouse
  onChange: (blouse: Blouse) => void
}

export function BlousePicker({ product, value, onChange }: BlousePickerProps) {
  return (
    <fieldset className={styles.picker}>
      <legend>Blouse piece</legend>
      <div className={styles.options}>
        {BLOUSES.map(({ id, label }) => {
          const isSoldOut = product.soldOutBlouses.includes(id)
          return (
            <label key={id} data-sold-out={isSoldOut || undefined}>
              <input type="radio" name="blouse" value={id} checked={value === id} disabled={isSoldOut} onChange={() => onChange(id)} />
              <span>
                {label}
                {isSoldOut && <span className="visually-hidden">, sold out</span>}
              </span>
            </label>
          )
        })}
      </div>
      <p>{value === 'unstitched' ? '0.8 m of matching cloth, for your own tailor.' : `Stitched to a ${value}-inch bust. Stitching is included.`}</p>
    </fieldset>
  )
}
