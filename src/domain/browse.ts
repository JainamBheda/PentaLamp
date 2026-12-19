import { percentOff } from './money'
import type { ColourId, Product, Rupees, WeaveId } from './types'

export type SortId = 'featured' | 'price-asc' | 'price-desc' | 'discount'

export const SORTS: { id: SortId; label: string }[] = [
  { id: 'featured', label: 'Shopkeeper’s picks' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'discount', label: 'Biggest discount' },
]

export type PriceBandId = 'under-1500' | '1500-5000' | '5000-12000' | 'over-12000'

export const PRICE_BANDS: { id: PriceBandId; label: string; from: Rupees; to: Rupees }[] = [
  { id: 'under-1500', label: 'Under ₹1,500', from: 0, to: 1499 },
  { id: '1500-5000', label: '₹1,500 to ₹5,000', from: 1500, to: 5000 },
  { id: '5000-12000', label: '₹5,001 to ₹12,000', from: 5001, to: 12000 },
  { id: 'over-12000', label: 'Over ₹12,000', from: 12001, to: Infinity },
]

export interface BrowseQuery {
  search: string
  weave: WeaveId | null
  colour: ColourId | null
  priceBand: PriceBandId | null
  savedOnly: boolean
  sort: SortId
}

/** Every word typed must appear somewhere in the saree's name, label, weave, fabric, colour or description. */
function matchesSearch(product: Product, search: string) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const text = [product.name, product.brand, product.weave, product.fabric, product.colour, product.description]
    .join(' ')
    .toLowerCase()
  return words.every((word) => text.includes(word))
}

const COMPARE: Record<SortId, (a: Product, b: Product) => number> = {
  featured: () => 0,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  discount: (a, b) => percentOff(b.mrp, b.price) - percentOff(a.mrp, a.price),
}

export function browse(products: Product[], query: BrowseQuery, wishlist: string[]): Product[] {
  const band = PRICE_BANDS.find((candidate) => candidate.id === query.priceBand)
  return products
    .filter(
      (product) =>
        (!query.weave || product.weave === query.weave) &&
        (!query.colour || product.colour === query.colour) &&
        (!band || (product.price >= band.from && product.price <= band.to)) &&
        (!query.savedOnly || wishlist.includes(product.id)) &&
        matchesSearch(product, query.search),
    )
    .sort(COMPARE[query.sort])
}
