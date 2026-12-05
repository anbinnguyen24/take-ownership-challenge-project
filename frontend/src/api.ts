export type Product = {
  id: string
  name: string
  category: string
  grade: string
  battery: number | null
  price: number
  stock: number
  description: string
  image: string | null
}
export type ProductInput = Omit<Product, 'id'>

export type OrderItem = { product_id: string; product_name: string; quantity: number; unit_price: number }
export type Order = {
  id: number
  code: string
  customer_name: string
  phone: string
  email: string
  address: string
  shipping_fee: number
  subtotal: number
  total: number
  status: string
  created_at: string
  items: OrderItem[]
}
export type Customer = { name: string; phone: string; email: string; address: string }
export type Overview = {
  revenue: number
  orders: number
  low_stock: number
  by_status: Record<string, number>
  low_items: { id: string; name: string; stock: number }[]
}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    const detail = body?.detail
    throw new Error(typeof detail === 'string' ? detail : 'Something went wrong')
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) })

export const api = {
  products: (p: { q?: string; category?: string; grade?: string; sort?: string }) =>
    call<Product[]>('/api/products?' + new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][])),
  product: (id: string) => call<Product>(`/api/products/${id}`),
  images: () => call<string[]>('/api/images'),
  createProduct: (p: ProductInput) => call<Product>('/api/products', json('POST', p)),
  updateProduct: (id: string, p: ProductInput) => call<Product>(`/api/products/${id}`, json('PUT', p)),
  deleteProduct: (id: string) => call<void>(`/api/products/${id}`, { method: 'DELETE' }),
  placeOrder: (c: Customer, items: { product_id: string; quantity: number }[]) =>
    call<Order>('/api/orders', json('POST', { ...c, items })),
  orders: (phone = '', status = '', q = '') =>
    call<Order[]>('/api/orders?' + new URLSearchParams(Object.entries({ phone, status, q }).filter(([, v]) => v))),
  setStatus: (code: string, status: string) =>
    call<Order>(`/api/orders/${code}/status`, json('PATCH', { status })),
  overview: () => call<Overview>('/api/overview'),
}
