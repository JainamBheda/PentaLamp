import core from '../assets/lamp/core.webp'
import petal1 from '../assets/lamp/petal-1.webp'
import petal2 from '../assets/lamp/petal-2.webp'
import petal3 from '../assets/lamp/petal-3.webp'
import petal4 from '../assets/lamp/petal-4.webp'
import petal5 from '../assets/lamp/petal-5.webp'
import styles from './Lamps.module.css'

const PETALS = [petal1, petal2, petal3, petal4, petal5]

interface LampsProps {
  size: number
  /** How many of the five lamps are burning. */
  lit?: number
  /** Light them one after another on first paint. */
  animate?: boolean
}

/** The shop logo. Panch-deep means five lamps, so each screen in the flow lights one. */
export function Lamps({ size, lit = 5, animate = false }: LampsProps) {
  return (
    <span className={styles.lamps} data-animate={animate || undefined} style={{ width: size, height: size }} aria-hidden="true">
      {PETALS.map((petal, index) => (
        <img key={petal} src={petal} alt="" data-lit={index < lit || undefined} style={{ animationDelay: `${0.25 + index * 0.28}s` }} />
      ))}
      <img src={core} alt="" className={styles.core} />
    </span>
  )
}
