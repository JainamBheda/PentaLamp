export type CardNetwork = 'Visa' | 'Mastercard' | 'RuPay'

/** An empty string means the field is valid. */
export type FieldError = string

const digitsOf = (value: string) => value.replace(/\D/g, '')

export const groupCardNumber = (value: string) =>
  digitsOf(value)
    .slice(0, 16)
    .replace(/(.{4})(?=.)/g, '$1 ')

/** Formats as the shopper types: "5" becomes "05/", "12" becomes "12/". */
export function formatExpiry(value: string, previous: string) {
  let digits = digitsOf(value).slice(0, 4)
  if (digits.length === 1 && digits > '1') digits = `0${digits}`
  const month = digits.slice(0, 2)
  const year = digits.slice(2)
  // While deleting, let the slash go too. Adding it straight back would trap the cursor.
  const isDeleting = value.length < previous.length
  return month.length === 2 && (year || !isDeleting) ? `${month}/${year}` : month
}

export function detectNetwork(number: string): CardNetwork | null {
  const digits = digitsOf(number)
  if (/^4/.test(digits)) return 'Visa'
  // RuPay shares 65 and 60 with Discover, which is not issued in India.
  if (/^(60|65|81|82|508|353|356)/.test(digits)) return 'RuPay'
  if (/^5[1-5]/.test(digits)) return 'Mastercard'
  const firstFour = Number(digits.slice(0, 4))
  if (digits.length >= 4 && firstFour >= 2221 && firstFour <= 2720) return 'Mastercard'
  return null
}

/** The Luhn checksum catches almost every mistyped digit. */
function passesLuhn(digits: string) {
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  return sum % 10 === 0
}

export interface CardDetails {
  number: string
  expiry: string
  cvv: string
  name: string
}

export function checkCardNumber(number: string): FieldError {
  const digits = digitsOf(number)
  if (!digits) return 'Enter the 16-digit card number.'
  if (digits.length < 16) return `That’s ${digits.length} digits. Card numbers have 16.`
  if (!detectNetwork(digits)) return 'We take Visa, Mastercard and RuPay cards.'
  if (!passesLuhn(digits)) return 'This number doesn’t look right. Check for a mistyped digit.'
  return ''
}

export function checkExpiry(expiry: string, now = new Date()): FieldError {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry)
  if (!match) return 'Enter the expiry as MM/YY.'
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return 'The month should be 01 to 12.'
  // A card works until the last moment of its expiry month.
  if (new Date(year, month, 1) <= now) return 'This card has expired. Use another one.'
  if (year > now.getFullYear() + 20) return 'Check the year. That’s too far away.'
  return ''
}

export const checkCvv = (cvv: string): FieldError => (/^\d{3}$/.test(cvv) ? '' : 'Enter the 3 digits from the back of the card.')

export const checkCardName = (name: string): FieldError =>
  /^[\p{L}][\p{L} .'-]+$/u.test(name.trim()) ? '' : 'Enter the name as printed on the card.'

export function checkUpiId(upiId: string): FieldError {
  const value = upiId.trim()
  if (!value) return 'Enter your UPI ID.'
  if (!value.includes('@')) return 'A UPI ID has an @ in it, like name@okaxis.'
  if (!/^[a-z0-9._-]{2,256}@[a-z][a-z0-9]{1,63}$/i.test(value)) return 'Check the UPI ID. It should look like name@okaxis.'
  return ''
}
