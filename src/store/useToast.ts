import { create } from 'zustand'

interface Toast {
  id: number
  message: string
  action?: { label: string; run: () => void }
}

interface ToastState {
  toast: Toast | null
  show: (message: string, action?: Toast['action']) => void
  dismiss: () => void
}

let nextId = 1

/** One toast at a time: a new message replaces the last. */
export const useToast = create<ToastState>()((set) => ({
  toast: null,
  show: (message, action) => set({ toast: { id: nextId++, message, action } }),
  dismiss: () => set({ toast: null }),
}))
