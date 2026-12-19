import { CORE, PETALS } from '../assets/lamp'
import styles from './Lamps.module.css'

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
      <img src={CORE} alt="" className={styles.core} />
    </span>
  )
}
