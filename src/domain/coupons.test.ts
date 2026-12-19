import { describe, expect, it } from 'vitest'
import { couponsAsOf } from '../data/coupons'
import { checkCoupon, redeemCode, sortCoupons } from './coupons'
import { line, saree } from './testing'

const now = new Date('2026-12-19T12:00:00')
const coupons = couponsAsOf(now)
const coupon = (code: string) => coupons.find((candidate) => candidate.code === code)!
const bagWorth = (price: number) => [line(saree('a', price))]

describe('checkCoupon', () => {
  it('caps a percentage coupon', () => {
    expect(checkCoupon(coupon('PANCH15'), bagWorth(1000), now)).toEqual({ usable: true, saving: 150 })
    expect(checkCoupon(coupon('PANCH15'), bagWorth(9000), now)).toEqual({ usable: true, saving: 300 })
  })

  it('rounds a percentage down to whole rupees', () => {
    expect(checkCoupon(coupon('PANCH15'), bagWorth(1299), now)).toEqual({ usable: true, saving: 194 })
  })

  it('unlocks exactly at the minimum order', () => {
    expect(checkCoupon(coupon('DIYA200'), bagWorth(1498), now)).toMatchObject({ usable: false, reason: 'Add ₹1 more to unlock' })
    expect(checkCoupon(coupon('DIYA200'), bagWorth(1499), now)).toEqual({ usable: true, saving: 200 })
  })

  it('says when it expired', () => {
    expect(checkCoupon(coupon('NAVRATRI25'), bagWorth(9000), now)).toMatchObject({ usable: false, reason: 'Expired on 13 Dec' })
  })

  it('counts only the matching weave', () => {
    const cotton = line(saree('cotton', 5000))
    const bandhani = saree('bandhani', 1500, 1500, 'bandhani')
    const check = (lines: Parameters<typeof checkCoupon>[1]) => checkCoupon(coupon('BANDHEJ10'), lines, now)
    expect(check([cotton])).toMatchObject({ reason: 'Add a Bandhani saree to unlock' })
    expect(check([cotton, line(bandhani)])).toMatchObject({ reason: 'Add ₹500 more in Bandhani sarees to unlock' })
    expect(check([cotton, line(bandhani, 2)])).toEqual({ usable: true, saving: 300 })
  })
})

describe('sortCoupons', () => {
  it('puts the biggest saving first and the closest unlock next', () => {
    const { available, unavailable } = sortCoupons(coupons, bagWorth(1600), now)
    expect(available.map((entry) => entry.coupon.code)).toEqual(['PANCH15', 'DIYA200'])
    expect(unavailable[0].coupon.code).toBe('UTSAV600')
    expect(available.length + unavailable.length).toBe(coupons.length)
  })
})

describe('redeemCode', () => {
  it('ignores case and spaces around the code', () => {
    expect(redeemCode('  diya200 ', coupons, bagWorth(2000), now)).toMatchObject({ ok: true, saving: 200 })
  })

  it.each([
    ['', 'Type a coupon code first.'],
    ['DIYA 200', 'Codes only have letters and numbers. Check for spaces or symbols.'],
    ['FREE', 'We don’t have a coupon called FREE. Check the spelling, or pick one below.'],
    ['UTSAV600', 'UTSAV600 can’t be used. Add ₹3,999 more to unlock.'],
    ['NAVRATRI25', 'NAVRATRI25 can’t be used. Expired on 13 Dec.'],
  ])('explains what is wrong with "%s"', (input, message) => {
    expect(redeemCode(input, coupons, bagWorth(2000), now)).toEqual({ ok: false, message })
  })
})
