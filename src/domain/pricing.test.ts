import { describe, expect, it } from 'vitest'
import { formatRupees, percentOff } from './money'
import { calculateTotals, canPayCash } from './pricing'
import { line, saree } from './testing'

describe('calculateTotals', () => {
  it('adds up: MRP - discount - coupon + delivery = payable', () => {
    const totals = calculateTotals([line(saree('a', 1299, 1999), 2), line(saree('b', 649, 999))], 200)
    expect(totals).toMatchObject({ itemCount: 3, mrp: 4997, discount: 1750, subtotal: 3247, couponDiscount: 200, delivery: 0 })
    expect(totals.payable).toBe(totals.mrp - totals.discount - totals.couponDiscount + totals.delivery)
    expect(totals.saved).toBe(1950)
  })

  it.each([
    [998, 49, 2],
    [999, 49, 1],
    [1000, 0, 0],
  ])('at ₹%i delivery is ₹%i and ₹%i more makes it free', (price, delivery, toFreeDelivery) => {
    expect(calculateTotals([line(saree('a', price))], 0)).toMatchObject({ delivery, toFreeDelivery })
  })

  it('keeps delivery free when a coupon drops the amount below the limit', () => {
    expect(calculateTotals([line(saree('a', 1100))], 300)).toMatchObject({ delivery: 0, payable: 800 })
  })

  it('charges nothing for an empty bag', () => {
    expect(calculateTotals([], 0)).toMatchObject({ itemCount: 0, delivery: 0, payable: 0, toFreeDelivery: 0 })
  })

  it('never lets a coupon take more than the bag is worth', () => {
    expect(calculateTotals([line(saree('a', 150))], 500).payable).toBe(49)
  })
})

it('allows cash only under ₹5,000', () => {
  expect(canPayCash(4999)).toBe(true)
  expect(canPayCash(5000)).toBe(false)
})

it('formats rupees the Indian way', () => {
  expect([1299, 12499, 124999].map(formatRupees)).toEqual(['₹1,299', '₹12,499', '₹1,24,999'])
  expect(percentOff(1999, 1299)).toBe(35)
})
