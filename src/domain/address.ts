import type { Address } from './types'

export type AddressDraft = Omit<Address, 'id'>
export type AddressErrors = Partial<Record<keyof AddressDraft, string>>

export function checkAddress(draft: AddressDraft): AddressErrors {
  const errors: AddressErrors = {}
  if (draft.name.trim().length < 2) errors.name = 'Who should we hand it to?'
  if (!/^[6-9]\d{9}$/.test(draft.phone)) errors.phone = 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.'
  if (!/^[1-9]\d{5}$/.test(draft.pincode)) errors.pincode = 'PIN codes have 6 digits and don’t start with 0.'
  if (draft.line.trim().length < 8) errors.line = 'Add the house number, street and area.'
  if (draft.city.trim().length < 2) errors.city = 'Enter the city.'
  if (!draft.state) errors.state = 'Choose a state.'
  return errors
}
