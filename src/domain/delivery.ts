import type { DeliverySlot } from './types'

export const WINDOWS = ['10 am to 1 pm', '2 pm to 5 pm', '6 pm to 9 pm']

/** Local calendar date. toISOString would shift the day for anyone ahead of UTC, like India. */
const isoDate = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')

/** The next four delivery days, starting three days out. No deliveries on Sunday. */
export function deliveryDays(now = new Date()): string[] {
  const days: string[] = []
  for (let offset = 3; days.length < 4; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
    if (day.getDay() !== 0) days.push(isoDate(day))
  }
  return days
}

/** A slot saved on an earlier visit may have passed, so fall back to the first one. */
export function resolveSlot(saved: DeliverySlot | null, now = new Date()): DeliverySlot {
  const days = deliveryDays(now)
  return saved && days.includes(saved.date) && WINDOWS.includes(saved.window) ? saved : { date: days[0], window: WINDOWS[0] }
}

/** Reads the date as local midnight, so "2026-12-22" is the 22nd everywhere. */
export const formatDay = (iso: string, options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', options)
