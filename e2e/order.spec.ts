import { expect, test } from '@playwright/test'

test('a customer places an order and the owner sees it', async ({ page }) => {
  const errors: string[] = []
  // Google Fonts is the one allowed external resource, so its failures do not count.
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.location().url.includes('fonts.g')) errors.push(m.text())
  })

  await page.goto('/')
  await expect(page.getByTestId('product-card')).toHaveCount(10)

  // MacBook Air M1 is 14.900.000, so shipping is free.
  await page.getByRole('link', { name: /MacBook Air M1/ }).click()
  await page.getByLabel('Quantity').fill('2')
  await page.getByRole('button', { name: 'Add to cart' }).click()
  await expect(page.getByTestId('cart-count')).toHaveText('2')
  await expect(page.getByTestId('cart-total')).toContainText('29.800.000 ₫')

  await page.getByRole('link', { name: 'Checkout' }).click()
  await page.getByRole('button', { name: 'Place order' }).click()
  await expect(page.getByText('This field is required')).toHaveCount(4)

  await page.getByLabel('Name').fill('Nguyen An')
  await page.getByLabel('Phone number').fill('0901234567')
  await page.getByLabel('Email').fill('an@mail.com')
  await page.getByLabel('Address').fill('1 Le Loi, Ho Chi Minh City')
  await page.getByRole('button', { name: 'Place order' }).click()

  const code = await page.getByTestId('order-code').innerText()
  expect(code).toMatch(/^TO-\d{5}$/)
  await expect(page.getByText('29.800.000 ₫')).toBeVisible()
  await expect(page.getByTestId('cart-count')).toHaveText('0')

  // Stock went down from 4 to 2.
  await page.goto('/product/d01')
  await expect(page.getByText('In stock:')).toContainText('2')

  await page.goto('/admin/orders')
  await expect(page.getByRole('row', { name: new RegExp(code) })).toContainText('Nguyen An')
  await expect(page.getByRole('row', { name: new RegExp(code) })).toContainText('29.800.000 ₫')

  expect(errors).toEqual([])
})
