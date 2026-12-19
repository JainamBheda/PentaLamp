import type { ReactNode } from 'react'
import styles from './ChoiceCard.module.css'

interface ChoiceCardProps {
  name: string
  checked: boolean
  onChoose: () => void
  disabled?: boolean
  children: ReactNode
}

/** A radio button with a large, card-shaped target. */
export function ChoiceCard({ name, checked, onChoose, disabled, children }: ChoiceCardProps) {
  return (
    <label className={styles.card}>
      <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onChoose} />
      <span>{children}</span>
    </label>
  )
}
