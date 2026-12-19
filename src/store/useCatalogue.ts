import { create } from 'zustand'
import type { Product } from '../domain/types'
import { fetchProducts } from '../services/catalogueApi'

interface CatalogueState {
  status: 'loading' | 'ready' | 'failed'
  products: Product[]
  load: () => Promise<void>
}

export const useCatalogue = create<CatalogueState>()((set) => ({
  status: 'loading',
  products: [],
  load: async () => {
    set({ status: 'loading' })
    try {
      set({ products: await fetchProducts(), status: 'ready' })
    } catch {
      set({ status: 'failed' })
    }
  },
}))
