import type { ReactNode } from 'react'
import { Lamps } from './Lamps'
import styles from './StepTitle.module.css'

interface StepTitleProps {
  /** Which of the five screens this is. That many lamps are lit. */
  step: number
  title: string
  children?: ReactNode
}

export function StepTitle({ step, title, children }: StepTitleProps) {
  return (
    <div className={styles.title}>
      <Lamps size={64} lit={step} />
      <div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </div>
  )
}
