import { useEffect, useState } from 'react'
import { useToast } from '../store/useToast'
import styles from './Toaster.module.css'

const VISIBLE_MS = 6000

export function Toaster() {
  const { toast, dismiss } = useToast()
  const [isHeld, setIsHeld] = useState(false)

  // Hovering or focusing the toast keeps it open, so Undo is never snatched away.
  useEffect(() => {
    if (!toast || isHeld) return
    const timer = setTimeout(dismiss, VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [toast, isHeld, dismiss])

  return (
    <div className={styles.region} role="status">
      {toast && (
        <div
          key={toast.id}
          className={`${styles.toast} on-ink`}
          onMouseEnter={() => setIsHeld(true)}
          onMouseLeave={() => setIsHeld(false)}
          onFocus={() => setIsHeld(true)}
          onBlur={() => setIsHeld(false)}
        >
          <p>{toast.message}</p>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action?.run()
                setIsHeld(false)
                dismiss()
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
