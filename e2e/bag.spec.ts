import { expect, test } from '@playwright/test'
import { bagCount, seedBag } from './helpers'

test('quantity, blouse and totals stay in step, and survive a refresh', async ({ page }) => {
  await seedBag(page, [{ productId: 'rann-bandhani' }])
  await page.goto('./bag')
  const bill = page.getByLabel('Price details')
  await expect(page.getByText(/Add ₹\d+ more for free delivery/)).toBeVisible()
  await expect(bill).toContainText('₹948') // 899 + 49 delivery

  await page.getByRole('button', { name: 'One more' }).click()
  await page.getByLabel('Blouse piece for Rann Bandhani').selectOption('38')
  await expect(bill).toContainText('₹1,798')
  await expect(bill).toContainText('Free')
  await expect(bagCount(page)).toContainText('2')

  await page.reload()
  await expect(page.getByLabel('Blouse piece for Rann Bandhani')).toHaveValue('38')
  await expect(bill).toContainText('₹1,798')
})

test('a removed saree can be brought back', async ({ page }) => {
  await seedBag(page, [{ productId: 'rann-bandhani' }])
  await page.goto('./bag')
  await page.getByRole('button', { name: 'Remove Rann Bandhani' }).click()
  await expect(page.getByRole('heading', { name: 'Your bag is empty' })).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('heading', { name: 'Rann Bandhani' })).toBeVisible()
})

test('a coupon is put on hold when the bag drops below its minimum', async ({ page }) => {
  await seedBag(page, [{ productId: 'phulwadi-bandhani', quantity: 2 }], 'DIYA200')
  await page.goto('./bag')
  const bill = page.getByLabel('Price details')
  await expect(bill).toContainText('₹2,398')
  await page.getByRole('button', { name: 'One less' }).click()
  await expect(page.getByText('DIYA200 is on hold')).toBeVisible()
  await expect(bill).toContainText('₹1,299')
  await page.getByRole('button', { name: 'One more' }).click()
  await expect(page.getByText('DIYA200 applied')).toBeVisible()
  await page.getByRole('button', { name: 'Remove coupon DIYA200' }).click()
  await expect(page.getByText('Apply a coupon')).toBeVisible()
})

test('typed coupon codes explain what went wrong', async ({ page }) => {
  await seedBag(page, [{ productId: 'phulwadi-bandhani' }])
  await page.goto('./coupons')
  const code = page.getByLabel('Have a code?')
  const error = page.getByRole('alert')
  for (const bad of ['', 'NOPE', 'NAVRATRI25', 'UTSAV600']) {
    await code.fill(bad)
    await code.press('Enter')
    await expect(error).not.toBeEmpty()
  }
  await code.fill('panch15')
  await code.press('Enter')
  await expect(page).toHaveURL(/\/bag$/)
  await expect(page.getByLabel('Price details')).toContainText('₹1,105') // 15% of 1,299 is 194.85, floored to 194
})
