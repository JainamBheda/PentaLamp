import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SAVED_ADDRESSES } from '../data/checkout'
import type { AddressDraft } from '../domain/address'
import type { Address, DeliverySlot, Order, PaymentMethod } from '../domain/types'

interface CheckoutState {
  addresses: Address[]
  addressId: string
  slot: DeliverySlot | null
  /** Remembered so the next checkout opens on it. Only the method, never its details. */
  lastMethod: PaymentMethod | null
  lastOrder: Order | null

  chooseAddress: (id: string) => void
  addAddress: (draft: AddressDraft) => void
  chooseSlot: (slot: DeliverySlot) => void
  placeOrder: (order: Order, method: PaymentMethod) => void
}

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      addresses: SAVED_ADDRESSES,
      addressId: SAVED_ADDRESSES[0].id,
      slot: null,
      lastMethod: null,
      lastOrder: null,

      chooseAddress: (addressId) => set({ addressId }),
      addAddress: (draft) => {
        const address = { ...draft, id: crypto.randomUUID() }
        set((state) => ({ addresses: [...state.addresses, address], addressId: address.id }))
      },
      chooseSlot: (slot) => set({ slot }),
      placeOrder: (lastOrder, lastMethod) => set({ lastOrder, lastMethod }),
    }),
    { name: 'pentalamp-checkout', version: 1 },
  ),
)
