import type { ReactNode } from 'react'
import { ChoiceCard } from '../../components/ChoiceCard'
import { Field } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { OTHER_BANKS, POPULAR_BANKS, UPI_APPS } from '../../data/checkout'
import { formatRupees } from '../../domain/money'
import { checkUpiId } from '../../domain/payment'
import { canPayCash, COD_LIMIT } from '../../domain/pricing'
import type { PaymentMethod, Rupees } from '../../domain/types'
import { CardFields } from './CardFields'
import type { PaymentDraft } from './paymentDraft'
import styles from './PaymentSection.module.css'

interface PaymentSectionProps {
  draft: PaymentDraft
  payable: Rupees
  onChange: (changes: Partial<PaymentDraft>) => void
}

export function PaymentSection({ draft, payable, onChange }: PaymentSectionProps) {
  const cashAllowed = canPayCash(payable)
  const choose = (method: PaymentMethod) => () => onChange({ method })

  return (
    <fieldset className={styles.methods}>
      <legend>How would you like to pay?</legend>

      <Method id="upi" title="UPI" note="Google Pay, PhonePe, Paytm or any UPI ID" draft={draft} onChoose={choose('upi')}>
        <fieldset className={styles.grid}>
          <legend className="visually-hidden">UPI app</legend>
          {UPI_APPS.map((app) => (
            <ChoiceCard key={app} name="upi" checked={draft.upiChoice === app} onChoose={() => onChange({ upiChoice: app })}>
              {app}
            </ChoiceCard>
          ))}
          <ChoiceCard name="upi" checked={draft.upiChoice === 'id'} onChoose={() => onChange({ upiChoice: 'id' })}>
            Enter UPI ID
          </ChoiceCard>
        </fieldset>
        {draft.upiChoice === 'id' && (
          <Field
            label="UPI ID"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@okaxis"
            hint="Demo: any valid ID works. Use fail@upi to see a failed payment."
            value={draft.upiId}
            error={checkUpiId(draft.upiId)}
            onChange={(event) => onChange({ upiId: event.target.value })}
          />
        )}
      </Method>

      <Method id="card" title="Card" note="Visa, Mastercard or RuPay" draft={draft} onChoose={choose('card')}>
        <CardFields draft={draft} onChange={onChange} />
      </Method>

      <Method id="netbanking" title="Net banking" note="Every major bank" draft={draft} onChoose={choose('netbanking')}>
        <fieldset className={styles.grid}>
          <legend className="visually-hidden">Popular banks</legend>
          {POPULAR_BANKS.map((bank) => (
            <ChoiceCard key={bank} name="bank" checked={draft.bank === bank} onChoose={() => onChange({ bank })}>
              {bank}
            </ChoiceCard>
          ))}
        </fieldset>
        <label className={styles.select}>
          <span>All other banks</span>
          <select value={OTHER_BANKS.includes(draft.bank) ? draft.bank : ''} onChange={(event) => onChange({ bank: event.target.value })}>
            <option value="">Choose a bank</option>
            {OTHER_BANKS.map((bank) => (
              <option key={bank}>{bank}</option>
            ))}
          </select>
          <Icon name="chevron" size={18} />
        </label>
      </Method>

      <Method
        id="cod"
        title="Cash on delivery"
        note={
          cashAllowed
            ? 'Pay in cash when your sarees arrive'
            : `Only for orders under ${formatRupees(COD_LIMIT)}. Yours is ${formatRupees(payable)}.`
        }
        draft={draft}
        disabled={!cashAllowed}
        onChoose={choose('cod')}
      />
    </fieldset>
  )
}

interface MethodProps {
  id: PaymentMethod
  title: string
  note: string
  draft: PaymentDraft
  disabled?: boolean
  onChoose: () => void
  children?: ReactNode
}

function Method({ id, title, note, draft, disabled, onChoose, children }: MethodProps) {
  const isOpen = draft.method === id
  return (
    <div className={styles.method} data-open={isOpen || undefined}>
      <label>
        <input type="radio" name="method" checked={isOpen} disabled={disabled} onChange={onChoose} />
        <span>
          <strong>{title}</strong>
          <span>{note}</span>
        </span>
      </label>
      {isOpen && children && <div className={styles.details}>{children}</div>}
    </div>
  )
}
