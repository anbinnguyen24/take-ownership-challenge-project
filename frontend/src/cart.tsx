import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type CartLine = { id: string; quantity: number }

const KEY = 'to-cart'

export function addToCart(lines: CartLine[], id: string, qty: number, stock: number): CartLine[] {
  const have = lines.find((l) => l.id === id)?.quantity ?? 0
  const quantity = Math.min(have + qty, stock)
  if (quantity < 1) return lines
  return [...lines.filter((l) => l.id !== id), { id, quantity }].sort((a, b) => a.id.localeCompare(b.id))
}

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0)

type Ctx = {
  lines: CartLine[]
  add: (id: string, qty: number, stock: number) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
}

const CartContext = createContext<Ctx>(null!)
export const useCart = () => useContext(CartContext)

function load(): CartLine[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(load)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(lines)), [lines])
  const value: Ctx = {
    lines,
    add: (id, qty, stock) => setLines((l) => addToCart(l, id, qty, stock)),
    setQty: (id, qty) =>
      setLines((l) => l.map((x) => (x.id === id ? { ...x, quantity: Math.max(1, qty) } : x))),
    remove: (id) => setLines((l) => l.filter((x) => x.id !== id)),
    clear: () => setLines([]),
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
