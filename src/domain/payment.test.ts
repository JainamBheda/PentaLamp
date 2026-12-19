import { describe, expect, it } from 'vitest'
import { checkCardNumber, checkExpiry, checkUpiId, detectNetwork, formatExpiry, groupCardNumber } from './payment'

describe('card number', () => {
  it('groups in fours and stops at 16 digits', () => {
    expect(groupCardNumber('4111-1111 1111x11119')).toBe('4111 1111 1111 1111')
    expect(groupCardNumber('4111')).toBe('4111')
  })

  it.each([
    ['4111', 'Visa'],
    ['5555', 'Mastercard'],
    ['2221', 'Mastercard'],
    ['6073', 'RuPay'],
    ['8172', 'RuPay'],
    ['3782', null],
  ])('reads %s as %s', (number, network) => expect(detectNetwork(number)).toBe(network))

  it('accepts a valid number and explains a bad one', () => {
    expect(checkCardNumber('4111 1111 1111 1111')).toBe('')
    expect(checkCardNumber('4111 1111 1111 1112')).toContain('mistyped')
    expect(checkCardNumber('4111 11')).toBe('That’s 6 digits. Card numbers have 16.')
    expect(checkCardNumber('3782 8224 6310 0055')).toContain('Visa, Mastercard and RuPay')
  })
})

describe('expiry', () => {
  it('formats while typing and lets go of the slash while deleting', () => {
    expect(formatExpiry('5', '')).toBe('05/')
    expect(formatExpiry('12', '1')).toBe('12/')
    expect(formatExpiry('123', '12')).toBe('12/3')
    expect(formatExpiry('12/', '12/3')).toBe('12')
    expect(formatExpiry('12', '12/')).toBe('12')
  })

  it('works through the last day of the month', () => {
    expect(checkExpiry('12/26', new Date(2026, 11, 31, 23))).toBe('')
    expect(checkExpiry('12/26', new Date(2027, 0, 1))).toContain('expired')
    expect(checkExpiry('13/28', new Date(2026, 11, 1))).toContain('01 to 12')
  })
})

describe('UPI ID', () => {
  it.each(['jainam@okaxis', 'a.b-c_1@upi', 'fail@upi', '9876543210@ybl'])('accepts %s', (id) => expect(checkUpiId(id)).toBe(''))
  it.each(['', 'jainam', '@upi', 'a@', 'two@at@upi', 'has space@upi', 'me@gmail.com'])('rejects "%s"', (id) =>
    expect(checkUpiId(id)).not.toBe(''),
  )
})
