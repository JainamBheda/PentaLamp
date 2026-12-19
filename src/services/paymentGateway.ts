import type { Rupees } from '../domain/types'

/** Only what the mock needs to pick an outcome. Full card details never leave the form. */
export interface PaymentRequest {
  amount: Rupees
  upiId?: string
  cardLastFour?: string
}

export type PaymentResult = { ok: true } | { ok: false; message: string }

const PROCESSING_MS = 2400

/** Mock payment gateway. Nothing is sent anywhere. */
export function requestPayment({ upiId, cardLastFour }: PaymentRequest): Promise<PaymentResult> {
  let result: PaymentResult = { ok: true }
  if (upiId?.toLowerCase() === 'fail@upi') {
    result = { ok: false, message: 'The bank declined the request from fail@upi.' }
  } else if (cardLastFour === '0002') {
    result = { ok: false, message: 'The bank declined the card ending 0002.' }
  }
  return new Promise((resolve) => setTimeout(() => resolve(result), PROCESSING_MS))
}
