import type { Coupon } from '../domain/types'

/** Expiry is stored as days from today so the demo never goes out of date. */
type CouponSeed = Omit<Coupon, 'expiresAt'> & { expiresInDays: number }

const SEEDS: CouponSeed[] = [
  {
    code: 'PANCH15',
    title: '15% off, up to ₹300',
    description: 'For everyday sarees. Works on the whole shelf.',
    discount: { kind: 'percent', percent: 15, cap: 300 },
    minimumOrder: 999,
    expiresInDays: 21,
    terms: ['15% is taken off the bag value after product discounts.', 'The most you can save is ₹300.', 'One use per order.'],
  },
  {
    code: 'DIYA200',
    title: '₹200 off',
    description: 'A flat ₹200 off once your bag crosses ₹1,499.',
    discount: { kind: 'flat', amount: 200 },
    minimumOrder: 1499,
    expiresInDays: 12,
    terms: ['Your bag needs to be ₹1,499 or more after product discounts.', 'Works on every weave.'],
  },
  {
    code: 'BANDHEJ10',
    title: '10% off Bandhani, up to ₹500',
    description: 'Only for the Bandhani and Leheriya shelf.',
    discount: { kind: 'percent', percent: 10, cap: 500 },
    minimumOrder: 2000,
    weaves: ['bandhani'],
    expiresInDays: 9,
    terms: [
      '10% is taken off the Bandhani sarees in your bag, not the rest.',
      'You need ₹2,000 of Bandhani in the bag.',
      'The most you can save is ₹500.',
    ],
  },
  {
    code: 'UTSAV600',
    title: '₹600 off',
    description: 'For a festive saree, or a few everyday ones together.',
    discount: { kind: 'flat', amount: 600 },
    minimumOrder: 5999,
    expiresInDays: 30,
    terms: ['Your bag needs to be ₹5,999 or more after product discounts.', 'Works on every weave.'],
  },
  {
    code: 'SHAADI2000',
    title: '₹2,000 off',
    description: 'For wedding shopping, when the bag gets serious.',
    discount: { kind: 'flat', amount: 2000 },
    minimumOrder: 18000,
    expiresInDays: 45,
    terms: ['Your bag needs to be ₹18,000 or more after product discounts.', 'Works on every weave.'],
  },
  {
    code: 'NAVRATRI25',
    title: '25% off, up to ₹1,000',
    description: 'Nine nights, nine sarees. This one has ended.',
    discount: { kind: 'percent', percent: 25, cap: 1000 },
    minimumOrder: 2500,
    expiresInDays: -6,
    terms: ['This offer has ended.'],
  },
]

const endOfDay = (now: Date, days: number) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 23, 59, 59).toISOString()

export const couponsAsOf = (now: Date): Coupon[] =>
  SEEDS.map(({ expiresInDays, ...coupon }) => ({ ...coupon, expiresAt: endOfDay(now, expiresInDays) }))

export const COUPONS = couponsAsOf(new Date())
