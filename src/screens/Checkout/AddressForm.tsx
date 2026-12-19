import { useState, type SyntheticEvent } from 'react'
import { Field } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { STATES } from '../../data/checkout'
import { checkAddress, type AddressDraft } from '../../domain/address'
import styles from './AddressForm.module.css'

const EMPTY: AddressDraft = { label: 'Home', name: '', phone: '', line: '', city: '', state: '', pincode: '' }
const digits = (value: string, limit: number) => value.replace(/\D/g, '').slice(0, limit)

interface AddressFormProps {
  onSave: (draft: AddressDraft) => void
  onBack: () => void
}

export function AddressForm({ onSave, onBack }: AddressFormProps) {
  const [draft, setDraft] = useState(EMPTY)
  const [wasSubmitted, setWasSubmitted] = useState(false)
  const errors = checkAddress(draft)
  const set = (changes: Partial<AddressDraft>) => setDraft({ ...draft, ...changes })

  function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    if (Object.keys(errors).length === 0) {
      onSave(draft)
      return
    }
    setWasSubmitted(true)
    // Take the shopper to the first thing that needs fixing, once the errors have rendered.
    const form = event.currentTarget
    requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field
        label="Full name"
        autoComplete="name"
        autoFocus
        value={draft.name}
        error={errors.name}
        showError={wasSubmitted}
        onChange={(event) => set({ name: event.target.value })}
      />
      <Field
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        value={draft.phone}
        error={errors.phone}
        showError={wasSubmitted}
        onChange={(event) => set({ phone: digits(event.target.value, 10) })}
      />
      <div className={styles.wide}>
        <Field
          label="House, street and area"
          autoComplete="street-address"
          value={draft.line}
          error={errors.line}
          showError={wasSubmitted}
          onChange={(event) => set({ line: event.target.value })}
        />
      </div>
      <Field
        label="PIN code"
        inputMode="numeric"
        autoComplete="postal-code"
        value={draft.pincode}
        error={errors.pincode}
        showError={wasSubmitted}
        onChange={(event) => set({ pincode: digits(event.target.value, 6) })}
      />
      <Field
        label="City"
        autoComplete="address-level2"
        value={draft.city}
        error={errors.city}
        showError={wasSubmitted}
        onChange={(event) => set({ city: event.target.value })}
      />
      <div className={styles.select}>
        <label htmlFor="address-state">State</label>
        <div>
          <select
            id="address-state"
            autoComplete="address-level1"
            value={draft.state}
            aria-invalid={wasSubmitted && Boolean(errors.state)}
            aria-describedby="address-state-error"
            onChange={(event) => set({ state: event.target.value })}
          >
            <option value="">Choose a state</option>
            {STATES.map((state) => (
              <option key={state}>{state}</option>
            ))}
          </select>
          <Icon name="chevron" size={18} />
        </div>
        <p id="address-state-error">{wasSubmitted && errors.state}</p>
      </div>
      <div className={styles.select}>
        <label htmlFor="address-label">Save as</label>
        <div>
          <select id="address-label" value={draft.label} onChange={(event) => set({ label: event.target.value as AddressDraft['label'] })}>
            <option>Home</option>
            <option>Work</option>
            <option>Other</option>
          </select>
          <Icon name="chevron" size={18} />
        </div>
      </div>
      <div className={`${styles.wide} ${styles.actions}`}>
        <button type="submit" className="button">
          Save and deliver here
        </button>
        <button type="button" className="text-button" onClick={onBack}>
          Back to saved addresses
        </button>
      </div>
    </form>
  )
}
