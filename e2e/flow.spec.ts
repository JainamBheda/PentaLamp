import { expect, test } from '@playwright/test'
import { bagCount, expectOrderPlaced, payButton } from './helpers'

test('a shopper goes from the shelf to a receipt', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Add to bag: Gulaal Banarasi' }).click()
  await expect(page.getByRole('radio', { name: '40' })).toBeDisabled()
  await page.getByRole('radio', { name: '36' }).check()
  await page.getByRole('button', { name: 'Add to bag for ₹9,499' }).click()
  await expect(bagCount(page)).toContainText('1')

  await bagCount(page).click()
  await expect(page.getByRole('heading', { name: 'Your bag' })).toBeVisible()
  await expect(page.getByLabel('Blouse piece for Gulaal Banarasi')).toHaveValue('36')

  await page.getByRole('link', { name: /Apply a coupon/ }).click()
  await page.getByRole('button', { name: /^Apply.*UTSAV600$/ }).click()
  await expect(page).toHaveURL(/\/bag$/)
  await expect(page.getByLabel('Price details')).toContainText('₹8,899')

  await page.getByRole('link', { name: 'Go to checkout' }).click()
  await expect(payButton(page)).toBeDisabled()
  await page.getByRole('radio', { name: 'PhonePe', exact: true }).check()
  await expect(payButton(page)).toHaveText('Pay ₹8,899')
  await payButton(page).click()
  await expect(page.getByText('Approve ₹8,899 in PhonePe.')).toBeVisible()

  await expectOrderPlaced(page)
  await expect(page.getByText(/^PL-\d{6}-\d{4}$/)).toBeVisible()
  await expect(page.getByLabel('Order details')).toContainText('₹8,899')
  await expect(page.getByLabel('Order details')).toContainText('UPI, PhonePe')

  // The receipt survives a refresh, and going back does not reopen checkout with an empty bag.
  await page.reload()
  await expectOrderPlaced(page)

  await page.getByRole('button', { name: 'Continue shopping' }).click()
  await expect(page.getByRole('heading', { name: /Point at one/ })).toBeVisible()
  await bagCount(page).click()
  await expect(page.getByRole('heading', { name: 'Your bag is empty' })).toBeVisible()
})

test('the receipt downloads as a picture', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Add to bag: Aamras' }).first().click()
  await page.getByRole('button', { name: /^Add to bag for/ }).click()
  await bagCount(page).click()
  await page.getByRole('link', { name: 'Go to checkout' }).click()
  await page.getByRole('radio', { name: /^Cash on delivery/ }).check()
  await payButton(page).click()
  await expectOrderPlaced(page)

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download receipt' }).click()
  expect((await download).suggestedFilename()).toMatch(/^PL-\d{6}-\d{4}\.png$/)
})
