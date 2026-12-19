import { expect, type Page } from '@playwright/test'

interface SeedLine {
  productId: string
  blouse?: string
  quantity?: number
}

/** Starts a test with sarees already in the bag. Runs once, so a refresh sees the app's own saved bag. */
export async function seedBag(page: Page, lines: SeedLine[], couponCode: string | null = null) {
  const bag = {
    state: { lines: lines.map((line) => ({ blouse: 'unstitched', quantity: 1, ...line })), couponCode, wishlist: [] },
    version: 1,
  }
  await page.addInitScript((value) => {
    if (!localStorage.getItem('pentalamp-bag')) localStorage.setItem('pentalamp-bag', value)
  }, JSON.stringify(bag))
}

export const bagCount = (page: Page) => page.getByRole('banner').getByRole('link', { name: /bag/i })

export const payButton = (page: Page) => page.getByRole('button', { name: /^(Pay ₹|Place order)/ })

export async function payByUpiId(page: Page, upiId: string) {
  await page.getByRole('radio', { name: 'Enter UPI ID' }).check()
  await page.getByLabel('UPI ID', { exact: true }).fill(upiId)
  await payButton(page).click()
}

export async function expectOrderPlaced(page: Page) {
  await expect(page.getByRole('heading', { name: 'Order placed' })).toBeVisible({ timeout: 10_000 })
}
