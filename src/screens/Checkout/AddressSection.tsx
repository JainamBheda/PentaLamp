import { useState } from 'react'
import { ChoiceCard } from '../../components/ChoiceCard'
import { Sheet } from '../../components/Sheet'
import type { Address } from '../../domain/types'
import { useCheckout } from '../../store/useCheckout'
import { AddressForm } from './AddressForm'
import styles from './AddressSection.module.css'

export function AddressSection({ selected }: { selected: Address }) {
  const { addresses, chooseAddress, addAddress } = useCheckout()
  const [open, setOpen] = useState<'list' | 'new' | null>(null)
  const close = () => setOpen(null)

  return (
    <section aria-labelledby="address-heading">
      <div className={styles.heading}>
        <h2 id="address-heading">Deliver to</h2>
        <button type="button" className="text-button" onClick={() => setOpen('list')}>
          Change address
        </button>
      </div>
      <AddressText address={selected} />

      {open && (
        <Sheet labelledBy="sheet-heading" onClose={close}>
          <div className={styles.sheet}>
            <h2 id="sheet-heading">{open === 'list' ? 'Choose an address' : 'Add an address'}</h2>
            {open === 'list' ? (
              <>
                <fieldset>
                  <legend className="visually-hidden">Saved addresses</legend>
                  {addresses.map((address) => (
                    <ChoiceCard key={address.id} name="address" checked={address.id === selected.id} onChoose={() => chooseAddress(address.id)}>
                      <AddressText address={address} />
                    </ChoiceCard>
                  ))}
                </fieldset>
                <div className={styles.actions}>
                  <button type="button" className="button" onClick={close}>
                    Deliver here
                  </button>
                  <button type="button" className="button button--outline" onClick={() => setOpen('new')}>
                    Add a new address
                  </button>
                </div>
              </>
            ) : (
              <AddressForm
                onSave={(draft) => {
                  addAddress(draft)
                  close()
                }}
                onBack={() => setOpen('list')}
              />
            )}
          </div>
        </Sheet>
      )}
    </section>
  )
}

export function AddressText({ address }: { address: Address }) {
  return (
    <span className={styles.address}>
      <strong>
        {address.name}, {address.label.toLowerCase()}
      </strong>
      <span>
        {address.line}, {address.city}, {address.state} {address.pincode}
      </span>
      <span>+91 {address.phone.replace(/(\d{5})(\d{5})/, '$1 $2')}</span>
    </span>
  )
}
