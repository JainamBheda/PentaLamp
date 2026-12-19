export type WeaveId =
  | 'bandhani'
  | 'banarasi'
  | 'kanjivaram'
  | 'paithani'
  | 'kasavu'
  | 'blockprint'
  | 'cotton'
  | 'chiffon'

export type ColourId = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink' | 'white'

/** The variant a shopper picks: how the matching blouse piece is finished. */
export type Blouse = 'unstitched' | '34' | '36' | '38' | '40' | '42'

/** All money in the app is whole rupees. */
export type Rupees = number

export interface Product {
  id: string
  brand: string
  name: string
  weave: WeaveId
  fabric: string
  colour: ColourId
  mrp: Rupees
  price: Rupees
  soldOutBlouses: Blouse[]
  description: string
}

/** What the bag stores. Prices are looked up, never saved, so they cannot go stale. */
export interface BagLine {
  productId: string
  blouse: Blouse
  quantity: number
}

/** A bag line joined with its product, ready to show or price. */
export interface PricedLine extends BagLine {
  product: Product
}

export interface Coupon {
  code: string
  title: string
  description: string
  discount: { kind: 'flat'; amount: Rupees } | { kind: 'percent'; percent: number; cap: Rupees }
  minimumOrder: Rupees
  /** ISO timestamp. */
  expiresAt: string
  /** When set, only sarees of these weaves count towards the coupon. */
  weaves?: WeaveId[]
  terms: string[]
}

export interface Address {
  id: string
  label: 'Home' | 'Work' | 'Other'
  name: string
  phone: string
  line: string
  city: string
  state: string
  pincode: string
}

export interface DeliverySlot {
  /** ISO date, e.g. 2026-12-22. */
  date: string
  window: string
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'

export interface Totals {
  itemCount: number
  mrp: Rupees
  discount: Rupees
  /** Selling price of everything in the bag, before any coupon. */
  subtotal: Rupees
  couponDiscount: Rupees
  delivery: Rupees
  payable: Rupees
  /** Product discount plus coupon. */
  saved: Rupees
  /** 0 once delivery is free. */
  toFreeDelivery: Rupees
}

/** A frozen copy of what was bought, so a later price change cannot alter a receipt. */
export interface Order {
  id: string
  placedAt: string
  lines: PricedLine[]
  totals: Totals
  couponCode: string | null
  paidWith: string
  isCashOnDelivery: boolean
  address: Address
  slot: DeliverySlot
}
