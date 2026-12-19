import type { Address } from '../domain/types'

export const SAVED_ADDRESSES: Address[] = [
  {
    id: 'home',
    label: 'Home',
    name: 'Aarti Mehta',
    phone: '9876543210',
    line: 'B-402, Sunrise Residency, Satellite Road',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincode: '380015',
  },
  {
    id: 'work',
    label: 'Work',
    name: 'Aarti Mehta',
    phone: '9876543210',
    line: '7th floor, Riverfront House, Ashram Road',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincode: '380009',
  },
]

/** Masked on purpose: there is no full number anywhere in the app. */
export const SAVED_CARDS = [
  { id: 'hdfc-visa', bank: 'HDFC Bank', network: 'Visa', lastFour: '4242' },
  { id: 'sbi-rupay', bank: 'SBI', network: 'RuPay', lastFour: '8100' },
] as const

export const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm'] as const

export const POPULAR_BANKS = ['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra', 'Bank of Baroda']

export const OTHER_BANKS = [
  'AU Small Finance Bank',
  'Bandhan Bank',
  'Bank of India',
  'Bank of Maharashtra',
  'Canara Bank',
  'Central Bank of India',
  'City Union Bank',
  'Federal Bank',
  'IDBI Bank',
  'IDFC FIRST Bank',
  'Indian Bank',
  'Indian Overseas Bank',
  'IndusInd Bank',
  'Karnataka Bank',
  'Karur Vysya Bank',
  'Punjab National Bank',
  'RBL Bank',
  'South Indian Bank',
  'UCO Bank',
  'Union Bank of India',
  'Yes Bank',
]

export const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]
