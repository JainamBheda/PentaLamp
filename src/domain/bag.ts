import type { BagLine, Blouse, PricedLine, Product } from './types'

export const MAX_PER_LINE = 5

export const BLOUSES: { id: Blouse; label: string }[] = [
  { id: 'unstitched', label: 'Unstitched' },
  { id: '34', label: '34' },
  { id: '36', label: '36' },
  { id: '38', label: '38' },
  { id: '40', label: '40' },
  { id: '42', label: '42' },
]

export const describeBlouse = (blouse: Blouse) =>
  blouse === 'unstitched' ? 'Unstitched blouse piece' : `Blouse stitched to ${blouse}`

const clamp = (quantity: number) => Math.min(Math.max(quantity, 1), MAX_PER_LINE)

export const isSameLine = (a: Pick<BagLine, 'productId' | 'blouse'>, b: Pick<BagLine, 'productId' | 'blouse'>) =>
  a.productId === b.productId && a.blouse === b.blouse

export function addLine(lines: BagLine[], productId: string, blouse: Blouse): BagLine[] {
  const added = { productId, blouse }
  if (lines.some((line) => isSameLine(line, added))) {
    return lines.map((line) => (isSameLine(line, added) ? { ...line, quantity: clamp(line.quantity + 1) } : line))
  }
  return [...lines, { ...added, quantity: 1 }]
}

export function setQuantity(lines: BagLine[], target: BagLine, quantity: number): BagLine[] {
  return lines.map((line) => (isSameLine(line, target) ? { ...line, quantity: clamp(quantity) } : line))
}

/** Changing to a blouse that is already in the bag merges the two lines. */
export function changeBlouse(lines: BagLine[], target: BagLine, blouse: Blouse): BagLine[] {
  if (target.blouse === blouse) return lines
  const twin = lines.find((line) => isSameLine(line, { ...target, blouse }))
  if (!twin) return lines.map((line) => (isSameLine(line, target) ? { ...line, blouse } : line))
  return lines
    .filter((line) => !isSameLine(line, target))
    .map((line) => (line === twin ? { ...twin, quantity: clamp(twin.quantity + target.quantity) } : line))
}

/** Join saved lines with the catalogue. Lines for products that no longer exist are dropped. */
export function priceLines(lines: BagLine[], products: Product[]): PricedLine[] {
  const byId = new Map(products.map((product) => [product.id, product]))
  return lines.flatMap((line) => {
    const product = byId.get(line.productId)
    return product ? [{ ...line, product }] : []
  })
}
