import type { Order } from './types'

/** Reads like PL-261219-4821: the date, then four random digits. */
function createOrderId(now: Date) {
  const date = [now.getFullYear() % 100, now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('')
  return `PL-${date}-${Math.floor(1000 + Math.random() * 9000)}`
}

export function createOrder(details: Omit<Order, 'id' | 'placedAt'>, now = new Date()): Order {
  return { id: createOrderId(now), placedAt: now.toISOString(), ...details }
}

export const formatPlacedAt = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })
