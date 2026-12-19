import { describe, expect, it } from 'vitest'
import { addLine, changeBlouse, MAX_PER_LINE, priceLines, setQuantity } from './bag'
import { saree } from './testing'
import type { BagLine } from './types'

const small: BagLine = { productId: 'a', blouse: '34', quantity: 2 }
const large: BagLine = { productId: 'a', blouse: '42', quantity: 1 }

describe('bag lines', () => {
  it('adds to the same line for the same blouse, and starts a new one otherwise', () => {
    expect(addLine([small], 'a', '34')).toEqual([{ ...small, quantity: 3 }])
    expect(addLine([small], 'a', '42')).toEqual([small, large])
  })

  it('keeps quantity between 1 and the limit', () => {
    expect(setQuantity([small], small, 0)[0].quantity).toBe(1)
    expect(setQuantity([small], small, 99)[0].quantity).toBe(MAX_PER_LINE)
  })

  it('merges lines when a blouse change makes them the same', () => {
    expect(changeBlouse([small, large], small, '42')).toEqual([{ ...large, quantity: 3 }])
    expect(changeBlouse([small], small, '36')).toEqual([{ ...small, blouse: '36' }])
  })

  it('drops lines for sarees that left the catalogue', () => {
    expect(priceLines([small, { ...small, productId: 'gone' }], [saree('a', 100)])).toHaveLength(1)
  })
})
