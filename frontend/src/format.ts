/** 190000 -> "190.000 ₫". Money is an integer number of VND. */
export function formatMoney(vnd: number): string {
  return vnd.toLocaleString('de-DE') + ' ₫'
}

export const FREE_SHIPPING_FROM = 500_000
export const SHIPPING_FEE = 30_000

/** Display only. The backend computes the real shipping and total. */
export function previewShipping(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE
}

export const GRADES: Record<string, { label: string; meaning: string }> = {
  A: { label: 'A', meaning: 'Like new' },
  B: { label: 'B', meaning: 'Light wear' },
  C: { label: 'C', meaning: 'Visible wear' },
  Parts: { label: 'Parts', meaning: 'For parts' },
}

export const CATEGORIES = ['Laptop', 'Phone', 'Tablet', 'Accessory'] as const
export const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled'] as const

/** Same flow as the backend rule. The backend still refuses anything else. */
export const NEXT_STATUS: Record<string, string[]> = {
  New: ['Shipping', 'Cancelled'],
  Shipping: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
}

export const STATUS_CLASS: Record<string, string> = {
  New: 'st-new', Shipping: 'st-shipping', Completed: 'st-done', Cancelled: 'st-cancel',
}

export const formatDate = (iso: string) =>
  new Date(iso.endsWith('Z') ? iso : iso + 'Z').toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export const PHONE_RE = /^0\d{9}$/
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
