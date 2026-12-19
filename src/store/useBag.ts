import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addLine, changeBlouse, isSameLine, MAX_PER_LINE, setQuantity } from '../domain/bag'
import type { BagLine, Blouse } from '../domain/types'

interface BagState {
  lines: BagLine[]
  /** The coupon the shopper chose. Whether it still applies is worked out in useBagSummary. */
  couponCode: string | null
  wishlist: string[]

  /** Returns false when that line is already at the limit. */
  add: (productId: string, blouse: Blouse) => boolean
  setQuantity: (line: BagLine, quantity: number) => void
  changeBlouse: (line: BagLine, blouse: Blouse) => void
  remove: (line: BagLine) => void
  /** Puts a removed line back where it was. */
  restore: (line: BagLine, index: number) => void
  clear: () => void

  applyCoupon: (code: string) => void
  removeCoupon: () => void
  toggleWishlist: (productId: string) => void
}

const pick = ({ productId, blouse, quantity }: BagLine): BagLine => ({ productId, blouse, quantity })

export const useBag = create<BagState>()(
  persist(
    (set, get) => ({
      lines: [],
      couponCode: null,
      wishlist: [],

      add: (productId, blouse) => {
        const existing = get().lines.find((line) => isSameLine(line, { productId, blouse }))
        if (existing && existing.quantity >= MAX_PER_LINE) return false
        set((state) => ({ lines: addLine(state.lines, productId, blouse) }))
        return true
      },
      setQuantity: (line, quantity) => set((state) => ({ lines: setQuantity(state.lines, line, quantity) })),
      changeBlouse: (line, blouse) => set((state) => ({ lines: changeBlouse(state.lines, pick(line), blouse) })),
      remove: (line) => set((state) => ({ lines: state.lines.filter((other) => !isSameLine(other, line)) })),
      restore: (line, index) =>
        set((state) => {
          const rest = state.lines.filter((other) => !isSameLine(other, line))
          return { lines: [...rest.slice(0, index), pick(line), ...rest.slice(index)] }
        }),
      clear: () => set({ lines: [], couponCode: null }),

      applyCoupon: (couponCode) => set({ couponCode }),
      removeCoupon: () => set({ couponCode: null }),
      toggleWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId],
        })),
    }),
    { name: 'pentalamp-bag', version: 1 },
  ),
)

// Keep a second open tab in step with this one.
window.addEventListener('storage', (event) => {
  if (event.key === 'pentalamp-bag') void useBag.persist.rehydrate()
})
