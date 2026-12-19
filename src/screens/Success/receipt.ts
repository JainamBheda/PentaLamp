import { CORE, PETALS } from '../../assets/lamp'
import { describeBlouse } from '../../domain/bag'
import { formatDay } from '../../domain/delivery'
import { formatRupees } from '../../domain/money'
import { formatPlacedAt } from '../../domain/order'
import type { Order } from '../../domain/types'

const WIDTH = 720
const MARGIN = 48
const INK = '#17090c'
const MUTED = '#695458'
const BODY = '"Anek Latin Variable", sans-serif'

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

/** Draws the receipt as a picture, because a picture is easy to forward. */
export async function drawReceipt(order: Order): Promise<File> {
  const layers = await Promise.all([...PETALS, CORE].map(loadImage))
  const canvas = document.createElement('canvas')
  const height = 700 + order.lines.length * 62
  canvas.width = WIDTH * 2
  canvas.height = height * 2
  const pen = canvas.getContext('2d')!
  pen.scale(2, 2)

  const text = (value: string, x: number, y: number, font = `400 18px ${BODY}`, colour = INK, align: CanvasTextAlign = 'left') => {
    pen.font = font
    pen.fillStyle = colour
    pen.textAlign = align
    pen.fillText(value, x, y, WIDTH - MARGIN * 2)
  }
  const row = (label: string, value: string, y: number, font?: string) => {
    text(label, MARGIN, y, font)
    text(value, WIDTH - MARGIN, y, font ?? `600 18px ${BODY}`, INK, 'right')
  }
  const rule = (y: number) => {
    pen.fillStyle = INK
    pen.fillRect(MARGIN, y, WIDTH - MARGIN * 2, 2)
  }

  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, WIDTH, height)

  // Black header with a temple border along its lower edge.
  pen.fillStyle = INK
  pen.fillRect(0, 0, WIDTH, 128)
  for (let x = 0; x < WIDTH; x += 20) {
    pen.beginPath()
    pen.moveTo(x, 128)
    pen.lineTo(x + 10, 140)
    pen.lineTo(x + 20, 128)
    pen.fill()
  }
  for (const layer of layers) pen.drawImage(layer, MARGIN, 26, 78, 78)
  text('PentaLamp', MARGIN + 96, 70, '400 36px "Rozha One", serif', '#fff')
  text('by Panchdeep Sarees', MARGIN + 96, 96, undefined, '#c9b8bb')

  row('Order', order.id, 190)
  row('Placed', formatPlacedAt(order.placedAt), 220)
  row(order.isCashOnDelivery ? 'To pay with' : 'Paid with', order.paidWith, 250)
  row('Arrives', `${formatDay(order.slot.date)}, ${order.slot.window}`, 280)
  rule(304)

  let y = 340
  for (const { product, blouse, quantity } of order.lines) {
    row(`${product.name} × ${quantity}`, formatRupees(product.price * quantity), y, `600 18px ${BODY}`)
    text(describeBlouse(blouse), MARGIN, y + 24, undefined, MUTED)
    y += 62
  }
  rule(y - 14)

  const { totals, address } = order
  row('Total MRP', formatRupees(totals.mrp), y + 24)
  row('Discount on MRP', `−${formatRupees(totals.discount)}`, y + 54)
  row(order.couponCode ? `Coupon ${order.couponCode}` : 'Coupon discount', totals.couponDiscount ? `−${formatRupees(totals.couponDiscount)}` : formatRupees(0), y + 84)
  row('Delivery fee', totals.delivery ? formatRupees(totals.delivery) : 'Free', y + 114)
  rule(y + 132)
  row(order.isCashOnDelivery ? 'To pay on delivery' : 'Amount paid', formatRupees(totals.payable), y + 170, `800 26px ${BODY}`)

  text('Deliver to', MARGIN, y + 220, undefined, MUTED)
  text(`${address.name}, ${address.line}`, MARGIN, y + 246)
  text(`${address.city}, ${address.state} ${address.pincode}`, MARGIN, y + 272)
  text('This is a demo order. No payment was taken.', MARGIN, height - 28, undefined, MUTED)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('The browser could not draw the receipt')
  return new File([blob], `${order.id}.png`, { type: 'image/png' })
}

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  URL.revokeObjectURL(url)
}
