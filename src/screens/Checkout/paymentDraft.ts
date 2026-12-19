import { SAVED_CARDS, UPI_APPS } from '../../data/checkout'
import { formatRupees } from '../../domain/money'
import { checkCardName, checkCardNumber, checkCvv, checkExpiry, checkUpiId, detectNetwork, type CardDetails } from '../../domain/payment'
import { canPayCash, COD_LIMIT } from '../../domain/pricing'
import type { PaymentMethod, Rupees } from '../../domain/types'
import type { PaymentRequest } from '../../services/paymentGateway'

/** What the shopper has filled in so far. Lives in component state only, and is never saved. */
export interface PaymentDraft {
  method: PaymentMethod
  /** An app name, or "id" when typing a UPI ID. */
  upiChoice: (typeof UPI_APPS)[number] | 'id' | null
  upiId: string
  /** A saved card's id, or "new". */
  cardChoice: string
  card: CardDetails
  bank: string
}

export const emptyDraft = (method: PaymentMethod): PaymentDraft => ({
  method,
  upiChoice: null,
  upiId: '',
  cardChoice: SAVED_CARDS[0].id,
  card: { number: '', expiry: '', cvv: '', name: '' },
  bank: '',
})

/** What is still missing, as a sentence for the shopper. Empty when the payment can go ahead. */
export function findProblem({ method, upiChoice, upiId, cardChoice, card, bank }: PaymentDraft, payable: Rupees): string {
  switch (method) {
    case 'upi':
      if (!upiChoice) return 'Choose a UPI app, or enter your UPI ID.'
      return upiChoice === 'id' ? checkUpiId(upiId) : ''
    case 'card':
      if (cardChoice !== 'new') return checkCvv(card.cvv)
      return checkCardNumber(card.number) || checkExpiry(card.expiry) || checkCvv(card.cvv) || checkCardName(card.name)
    case 'netbanking':
      return bank ? '' : 'Choose your bank.'
    case 'cod':
      return canPayCash(payable) ? '' : `Cash on delivery is for orders under ${formatRupees(COD_LIMIT)}.`
  }
}

/** How the payment reads on the receipt, with card numbers masked. */
export function describePayment({ method, upiChoice, upiId, cardChoice, card, bank }: PaymentDraft): string {
  switch (method) {
    case 'upi':
      return upiChoice === 'id' ? `UPI, ${upiId.trim()}` : `UPI, ${upiChoice}`
    case 'card': {
      const saved = SAVED_CARDS.find((candidate) => candidate.id === cardChoice)
      return saved ? `${saved.network} card ending ${saved.lastFour}` : `${detectNetwork(card.number)} card ending ${card.number.slice(-4)}`
    }
    case 'netbanking':
      return `Net banking, ${bank}`
    case 'cod':
      return 'Cash on delivery'
  }
}

/** The little the mock gateway needs to decide an outcome. */
export function toRequest({ method, upiChoice, upiId, cardChoice, card }: PaymentDraft, amount: Rupees): PaymentRequest {
  if (method === 'upi' && upiChoice === 'id') return { amount, upiId: upiId.trim() }
  if (method === 'card' && cardChoice === 'new') return { amount, cardLastFour: card.number.slice(-4) }
  return { amount }
}
