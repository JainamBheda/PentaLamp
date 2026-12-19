import { useRef, type ChangeEvent } from 'react'
import { ChoiceCard } from '../../components/ChoiceCard'
import { Field } from '../../components/Field'
import { SAVED_CARDS } from '../../data/checkout'
import {
  checkCardName,
  checkCardNumber,
  checkCvv,
  checkExpiry,
  detectNetwork,
  formatExpiry,
  groupCardNumber,
  type CardDetails,
} from '../../domain/payment'
import type { PaymentDraft } from './paymentDraft'
import styles from './CardFields.module.css'

const countDigits = (value: string) => value.replace(/\D/g, '').length

/** Keeps the cursor after the same digit when spaces are added or removed around it. */
function restoreCursor(input: HTMLInputElement, formatted: string, digitsBefore: number) {
  let position = 0
  for (let seen = 0; seen < digitsBefore && position < formatted.length; position++) {
    if (formatted[position] !== ' ') seen++
  }
  requestAnimationFrame(() => {
    if (document.activeElement === input) input.setSelectionRange(position, position)
  })
}

interface CardFieldsProps {
  draft: PaymentDraft
  onChange: (changes: Partial<PaymentDraft>) => void
}

export function CardFields({ draft, onChange }: CardFieldsProps) {
  const { card, cardChoice } = draft
  const expiry = useRef<HTMLInputElement>(null)
  const cvv = useRef<HTMLInputElement>(null)
  const name = useRef<HTMLInputElement>(null)

  const setCard = (changes: Partial<CardDetails>) => onChange({ card: { ...card, ...changes } })
  const chooseCard = (id: string) => onChange({ cardChoice: id, card: { ...card, cvv: '' } })

  // Each field passes focus to the next one as soon as it is complete and correct.
  function changeNumber({ target }: ChangeEvent<HTMLInputElement>) {
    const number = groupCardNumber(target.value)
    restoreCursor(target, number, countDigits(target.value.slice(0, target.selectionStart ?? undefined)))
    setCard({ number })
    if (number !== card.number && !checkCardNumber(number)) expiry.current?.focus()
  }

  function changeExpiry({ target }: ChangeEvent<HTMLInputElement>) {
    const next = formatExpiry(target.value, card.expiry)
    setCard({ expiry: next })
    if (next !== card.expiry && !checkExpiry(next)) cvv.current?.focus()
  }

  function changeCvv({ target }: ChangeEvent<HTMLInputElement>) {
    const next = target.value.replace(/\D/g, '').slice(0, 3)
    setCard({ cvv: next })
    if (next !== card.cvv && !checkCvv(next)) name.current?.focus()
  }

  const fillTestCard = () =>
    setCard({
      number: '4111 1111 1111 1111',
      expiry: `12/${String(new Date().getFullYear() + 2).slice(-2)}`,
      cvv: '123',
      name: 'Test Shopper',
    })

  const cvvField = (
    <Field
      ref={cvv}
      label="CVV"
      type="password"
      inputMode="numeric"
      autoComplete="off"
      placeholder="3 digits"
      value={card.cvv}
      error={checkCvv(card.cvv)}
      onChange={changeCvv}
    />
  )

  return (
    <>
      <fieldset className={styles.choices}>
        <legend className="visually-hidden">Card</legend>
        {SAVED_CARDS.map(({ id, bank, network, lastFour }) => (
          <ChoiceCard key={id} name="card" checked={cardChoice === id} onChoose={() => chooseCard(id)}>
            <strong>{bank}</strong> {network}
            <br />
            <span aria-hidden="true">•••• {lastFour}</span>
            <span className="visually-hidden">ending {lastFour.split('').join(' ')}</span>
          </ChoiceCard>
        ))}
        <ChoiceCard name="card" checked={cardChoice === 'new'} onChoose={() => chooseCard('new')}>
          <strong>New card</strong>
          <br />
          Credit or debit
        </ChoiceCard>
      </fieldset>

      {cardChoice !== 'new' && <div className={styles.savedCvv}>{cvvField}</div>}

      {cardChoice === 'new' && (
        <div className={styles.fields}>
          <p className={styles.demo}>
            This is a demo, so please don’t type a real card.
            <button type="button" className="text-button" onClick={fillTestCard}>
              Fill a test card
            </button>
          </p>
          <div className={styles.wide}>
            <Field
              label="Card number"
              inputMode="numeric"
              autoComplete="off"
              placeholder="0000 0000 0000 0000"
              value={card.number}
              error={checkCardNumber(card.number)}
              suffix={detectNetwork(card.number)}
              onChange={changeNumber}
            />
          </div>
          <Field
            ref={expiry}
            label="Expiry"
            inputMode="numeric"
            autoComplete="off"
            placeholder="MM/YY"
            value={card.expiry}
            error={checkExpiry(card.expiry)}
            onChange={changeExpiry}
          />
          {cvvField}
          <div className={styles.wide}>
            <Field
              ref={name}
              label="Name on card"
              autoComplete="off"
              value={card.name}
              error={checkCardName(card.name)}
              onChange={(event) => setCard({ name: event.target.value })}
            />
          </div>
        </div>
      )}
    </>
  )
}
