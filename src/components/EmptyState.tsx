import type { ReactNode } from 'react'
import { Lamps } from './Lamps'
import styles from './EmptyState.module.css'

interface EmptyStateProps {
  title: string
  children: ReactNode
  action: ReactNode
  as?: 'h1' | 'h2'
}

export function EmptyState({ title, children, action, as: Heading = 'h2' }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <Lamps size={120} lit={0} />
      <Heading>{title}</Heading>
      <p>{children}</p>
      {action}
    </div>
  )
}
