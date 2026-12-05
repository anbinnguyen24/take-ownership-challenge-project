import { describe, expect, it } from 'vitest'
import { EMAIL_RE, formatMoney, PHONE_RE, previewShipping } from '../src/format'
import { cartCount, addToCart, type CartLine } from '../src/cart'

describe('formatMoney', () => {
  it('uses dots and the dong sign', () => {
    expect(formatMoney(190000)).toBe('190.000 ₫')
    expect(formatMoney(14900000)).toBe('14.900.000 ₫')
    expect(formatMoney(0)).toBe('0 ₫')
  })
})

describe('shipping preview', () => {
  it('is free from 500.000', () => {
    expect(previewShipping(499999)).toBe(30000)
    expect(previewShipping(500000)).toBe(0)
  })
})

describe('validation patterns', () => {
  it('phone is 10 digits starting with 0', () => {
    expect(PHONE_RE.test('0901234567')).toBe(true)
    expect(PHONE_RE.test('901234567')).toBe(false)
    expect(PHONE_RE.test('09012345678')).toBe(false)
  })
  it('email looks like name@domain.com', () => {
    expect(EMAIL_RE.test('an@mail.com')).toBe(true)
    expect(EMAIL_RE.test('an@mail')).toBe(false)
  })
})

describe('cart', () => {
  it('counts every unit and caps at stock', () => {
    let lines: CartLine[] = []
    lines = addToCart(lines, 'd01', 2, 4)
    lines = addToCart(lines, 'd01', 5, 4)
    lines = addToCart(lines, 'd02', 1, 6)
    expect(lines.find((l) => l.id === 'd01')?.quantity).toBe(4)
    expect(cartCount(lines)).toBe(5)
  })
})

describe('order status flow', () => {
  it('moves forward and can be cancelled until completed', async () => {
    const { NEXT_STATUS } = await import('../src/format')
    expect(NEXT_STATUS.New).toEqual(['Shipping', 'Cancelled'])
    expect(NEXT_STATUS.Shipping).toEqual(['Completed', 'Cancelled'])
    expect(NEXT_STATUS.Completed).toEqual([])
    expect(NEXT_STATUS.Cancelled).toEqual([])
  })
})
