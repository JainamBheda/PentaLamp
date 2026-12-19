import type { Blouse, PricedLine, Product, WeaveId } from './types'

export const saree = (id: string, price: number, mrp = price, weave: WeaveId = 'cotton'): Product => ({
  id,
  brand: 'Kiran',
  name: id,
  weave,
  fabric: 'Cotton',
  colour: 'red',
  mrp,
  price,
  soldOutBlouses: [],
  description: '',
})

export const line = (product: Product, quantity = 1, blouse: Blouse = 'unstitched'): PricedLine => ({
  productId: product.id,
  blouse,
  quantity,
  product,
})
