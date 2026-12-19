import { describe, expect, it } from 'vitest'
import { describePayment, emptyDraft, findProblem, toRequest } from './paymentDraft'

const card = { number: '4111 1111 1111 1111', expiry: '12/40', cvv: '123', name: 'Test Shopper' }

describe('findProblem', () => {
  it('asks for a UPI choice, then a valid ID', () => {
    const draft = emptyDraft('upi')
    expect(findProblem(draft, 500)).toContain('Choose a UPI app')
    expect(findProblem({ ...draft, upiChoice: 'Paytm' }, 500)).toBe('')
    expect(findProblem({ ...draft, upiChoice: 'id', upiId: 'oops' }, 500)).not.toBe('')
    expect(findProblem({ ...draft, upiChoice: 'id', upiId: 'me@upi' }, 500)).toBe('')
  })

  it('needs only a CVV for a saved card, and everything for a new one', () => {
    const draft = emptyDraft('card')
    expect(findProblem({ ...draft, card: { ...draft.card, cvv: '123' } }, 500)).toBe('')
    expect(findProblem({ ...draft, cardChoice: 'new', card: { ...draft.card, cvv: '123' } }, 500)).toContain('card number')
    expect(findProblem({ ...draft, cardChoice: 'new', card }, 500)).toBe('')
  })

  it('refuses cash from ₹5,000 up', () => {
    expect(findProblem(emptyDraft('cod'), 4999)).toBe('')
    expect(findProblem(emptyDraft('cod'), 5000)).toContain('under ₹5,000')
  })
})

it('never puts more than four card digits on a receipt or in a request', () => {
  const draft = { ...emptyDraft('card'), cardChoice: 'new', card }
  expect(describePayment(draft)).toBe('Visa card ending 1111')
  expect(toRequest(draft, 500)).toEqual({ amount: 500, cardLastFour: '1111' })
})
