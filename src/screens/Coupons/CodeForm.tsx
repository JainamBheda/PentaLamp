import { useState, type SyntheticEvent } from 'react'
import { COUPONS } from '../../data/coupons'
import { redeemCode } from '../../domain/coupons'
import type { Coupon, PricedLine, Rupees } from '../../domain/types'
import styles from './CodeForm.module.css'

interface CodeFormProps {
  lines: PricedLine[]
  onApply: (coupon: Coupon, saving: Rupees) => void
}

export function CodeForm({ lines, onApply }: CodeFormProps) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  function submit(event: SyntheticEvent) {
    event.preventDefault()
    const result = redeemCode(code, COUPONS, lines)
    if (result.ok) onApply(result.coupon, result.saving)
    else setError(result.message)
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <label htmlFor="coupon-code">Have a code?</label>
      <div>
        <input
          id="coupon-code"
          value={code}
          placeholder="DIYA200"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={20}
          aria-invalid={error !== ''}
          aria-describedby="coupon-code-error"
          onChange={(event) => {
            setCode(event.target.value.toUpperCase())
            setError('')
          }}
        />
        <button type="submit" className="button">
          Apply
        </button>
      </div>
      <p id="coupon-code-error" role="alert">
        {error}
      </p>
    </form>
  )
}
