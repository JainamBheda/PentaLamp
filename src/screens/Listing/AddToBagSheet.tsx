import { useState } from 'react'
import { useNavigate } from 'react-router'
import { BlousePicker } from '../../components/BlousePicker'
import { SareeImage } from '../../components/SareeImage'
import { Sheet } from '../../components/Sheet'
import { texture } from '../../data/textures'
import { weaveById } from '../../data/weaves'
import { describeBlouse, MAX_PER_LINE } from '../../domain/bag'
import { formatRupees, percentOff } from '../../domain/money'
import type { Blouse, Product } from '../../domain/types'
import { useBag } from '../../store/useBag'
import { useToast } from '../../store/useToast'
import styles from './AddToBagSheet.module.css'

export function AddToBagSheet({ product, onClose }: { product: Product; onClose: () => void }) {
  const [blouse, setBlouse] = useState<Blouse>('unstitched')
  const add = useBag((state) => state.add)
  const showToast = useToast((state) => state.show)
  const navigate = useNavigate()

  function addToBag() {
    const viewBag = { label: 'View bag', run: () => void navigate('/bag') }
    if (add(product.id, blouse)) showToast(`${product.name} added. ${describeBlouse(blouse)}.`, viewBag)
    else showToast(`You already have ${MAX_PER_LINE} of these, the most we sell in one order.`, viewBag)
    onClose()
  }

  return (
    <Sheet labelledBy="saree-name" onClose={onClose}>
      <div className={styles.layout}>
        <div className={styles.photos}>
          <SareeImage product={product} sizes="(min-width: 760px) 440px, 50vw" eager alt={`${product.name} saree, draped`} />
          <SareeImage product={product} shot="b" sizes="(min-width: 760px) 440px, 50vw" eager alt={`${product.name} saree, second view`} />
        </div>
        <div className={styles.details}>
          <div className={styles.border} style={texture(product.weave, 28)} />
          <p className={styles.brand}>{product.brand}</p>
          <h2 id="saree-name">{product.name}</h2>
          <p className={styles.price}>
            <strong>{formatRupees(product.price)}</strong> <s>{formatRupees(product.mrp)}</s> <em>{percentOff(product.mrp, product.price)}% off</em>
          </p>
          <p>{product.description}</p>
          <dl>
            <div>
              <dt>Weave</dt>
              <dd>{weaveById(product.weave).label}</dd>
            </div>
            <div>
              <dt>Fabric</dt>
              <dd>{product.fabric}</dd>
            </div>
            <div>
              <dt>Length</dt>
              <dd>5.5 m</dd>
            </div>
          </dl>
          <BlousePicker product={product} value={blouse} onChange={setBlouse} />
          <button type="button" className={`button ${styles.add}`} onClick={addToBag}>
            Add to bag for {formatRupees(product.price)}
          </button>
        </div>
      </div>
    </Sheet>
  )
}
