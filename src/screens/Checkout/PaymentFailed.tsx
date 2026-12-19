import { useEffect, useRef } from 'react'
import styles from './PaymentFailed.module.css'

interface PaymentFailedProps {
  message: string
  canRetry: boolean
  onRetry: () => void
  onChangeMethod: () => void
}

export function PaymentFailed({ message, canRetry, onRetry, onChangeMethod }: PaymentFailedProps) {
  const banner = useRef<HTMLDivElement>(null)
  useEffect(() => {
    banner.current?.focus({ preventScroll: true })
    banner.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [])

  return (
    <div ref={banner} className={styles.banner} role="alert" tabIndex={-1}>
      <h2>Your payment didn’t go through</h2>
      <p>{message} No money has left your account, and your bag is as you left it.</p>
      <div>
        <button type="button" className="button" disabled={!canRetry} onClick={onRetry}>
          Try again
        </button>
        <button type="button" className="button button--outline" onClick={onChangeMethod}>
          Pay another way
        </button>
      </div>
    </div>
  )
}
