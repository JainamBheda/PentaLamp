import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import styles from './Field.module.css'

interface FieldProps extends ComponentProps<'input'> {
  label: string
  /** Shown once the shopper has left the field, so nobody is told off mid-typing. */
  error?: string
  /** Show the error straight away, for example after a failed submit. */
  showError?: boolean
  hint?: string
  /** Sits inside the box on the right, like a card network name. */
  suffix?: ReactNode
}

export function Field({ label, error = '', showError = false, hint, suffix, onBlur, ...input }: FieldProps) {
  const id = useId()
  const [wasLeft, setWasLeft] = useState(false)
  const visibleError = showError || wasLeft ? error : ''

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.box}>
        <input
          {...input}
          id={id}
          aria-invalid={visibleError !== ''}
          aria-describedby={`${id}-note`}
          onBlur={(event) => {
            if (event.target.value) setWasLeft(true)
            onBlur?.(event)
          }}
        />
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
      <p id={`${id}-note`} data-error={visibleError !== '' || undefined}>
        {visibleError || hint}
      </p>
    </div>
  )
}
