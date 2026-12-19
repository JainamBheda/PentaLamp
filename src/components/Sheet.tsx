import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'
import styles from './Sheet.module.css'

interface SheetProps {
  labelledBy: string
  onClose: () => void
  children: ReactNode
}

/**
 * A native modal dialog: the browser traps focus, handles Escape and returns
 * focus to the button that opened it. A bottom sheet on phones, centred on desktop.
 */
export function Sheet({ labelledBy, onClose, children }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // The dialog has no padding, so a click on the element itself is a click on the backdrop.
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div className={styles.content}>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <Icon name="close" />
        </button>
        {children}
      </div>
    </dialog>
  )
}
