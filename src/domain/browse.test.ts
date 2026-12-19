import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { browse, type BrowseQuery } from './browse'
import { percentOff } from './money'
import type { Product } from './types'

const products: Product[] = JSON.parse(readFileSync('public/api/products.json', 'utf8'))
const everything: BrowseQuery = { search: '', weave: null, colour: null, priceBand: null, savedOnly: false, sort: 'featured' }
const find = (query: Partial<BrowseQuery>, wishlist: string[] = []) => browse(products, { ...everything, ...query }, wishlist)

it('sorts by price both ways and by discount', () => {
  const cheapFirst = find({ sort: 'price-asc' }).map((product) => product.price)
  expect(cheapFirst).toEqual([...cheapFirst].sort((a, b) => a - b))
  expect(find({ sort: 'price-desc' })[0].price).toBe(Math.max(...cheapFirst))
  const discounts = find({ sort: 'discount' }).map((product) => percentOff(product.mrp, product.price))
  expect(discounts).toEqual([...discounts].sort((a, b) => b - a))
})

it('combines filters and search', () => {
  const result = find({ weave: 'bandhani', priceBand: 'under-1500', search: 'RED  print' })
  expect(result.map((product) => product.id)).toEqual(['rann-bandhani', 'phulwadi-bandhani'])
  expect(find({ search: 'sneakers' })).toEqual([])
})

it('shows only saved sarees', () => {
  expect(find({ savedOnly: true }, ['aamras-mul']).map((product) => product.id)).toEqual(['aamras-mul'])
})

it('every price band is reachable and none overlap', () => {
  const bands = ['under-1500', '1500-5000', '5000-12000', 'over-12000'] as const
  const counts = bands.map((priceBand) => find({ priceBand }).length)
  expect(counts.every(Boolean)).toBe(true)
  expect(counts.reduce((a, b) => a + b)).toBe(products.length)
})
