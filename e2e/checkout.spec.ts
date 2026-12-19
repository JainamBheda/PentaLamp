import { expect, test } from '@playwright/test'
import { bagCount, expectOrderPlaced, payButton, payByUpiId, seedBag } from './helpers'

test.describe('with a small bag', () => {
  test.beforeEach(async ({ page }) => {
    await seedBag(page, [{ productId: 'phulwadi-bandhani', blouse: '38' }])
    await page.goto('./checkout')
  })

  test('a failed payment keeps the bag and can be retried', async ({ page }) => {
    await payByUpiId(page, 'fail@upi')
    const failure = page.getByRole('alert').filter({ hasText: 'didn’t go through' })
    await expect(failure).toBeVisible({ timeout: 10_000 })
    await expect(bagCount(page)).toContainText('1')

    await page.getByLabel('UPI ID', { exact: true }).fill('meera@okaxis')
    await page.getByRole('button', { name: 'Try again' }).click()
    await expectOrderPlaced(page)
  })

  test('tapping Pay twice places one order', async ({ page }) => {
    await page.evaluate(() => {
      const counter = window as Window & { orders?: number }
      const setItem = localStorage.setItem.bind(localStorage)
      Storage.prototype.setItem = (key, value) => {
        if (key === 'pentalamp-checkout' && JSON.parse(value).state.lastOrder) counter.orders = (counter.orders ?? 0) + 1
        setItem(key, value)
      }
    })
    await page.getByRole('radio', { name: 'Paytm', exact: true }).check()
    // Both clicks land in one task, before React can re-render and disable anything.
    await payButton(page).evaluate((button: HTMLButtonElement) => {
      button.click()
      button.click()
    })
    await expectOrderPlaced(page)
    expect(await page.evaluate(() => (window as Window & { orders?: number }).orders)).toBe(1)
  })

  test('a card can be typed without leaving the keyboard, and is never saved', async ({ page }) => {
    await page.getByRole('radio', { name: /^Card Visa/ }).check()
    await page.getByRole('radio', { name: /New card/ }).check()
    await page.getByLabel('Card number').pressSequentially('5555555555554444')
    await expect(page.getByLabel('Card number')).toHaveValue('5555 5555 5555 4444')
    await expect(page.getByText('Mastercard', { exact: true })).toBeVisible()
    // Focus has moved on by itself at each step.
    await page.keyboard.type('1240')
    await expect(page.getByLabel('Expiry')).toHaveValue('12/40')
    await page.keyboard.type('321')
    await page.keyboard.type('Meera Shah')
    await page.keyboard.press('Enter')
    await expectOrderPlaced(page)
    await expect(page.getByLabel('Order details')).toContainText('Mastercard card ending 4444')

    const saved = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))
    expect(saved.replace(/\s/g, '')).not.toContain('555555555555')
    expect(saved).not.toContain('Meera Shah')
  })

  test('wrong details are explained and keep Pay disabled', async ({ page }) => {
    await page.getByRole('radio', { name: 'Enter UPI ID' }).check()
    await page.getByLabel('UPI ID', { exact: true }).fill('meera')
    await page.getByLabel('UPI ID', { exact: true }).blur()
    await expect(page.getByLabel('UPI ID', { exact: true })).toHaveAttribute('aria-invalid', 'true')
    await expect(payButton(page)).toBeDisabled()
  })

  test('cash is offered, and the last method is remembered', async ({ page }) => {
    await page.getByRole('radio', { name: /^Cash on delivery/ }).check()
    await expect(payButton(page)).toHaveText('Place order for ₹1,299')
    await payButton(page).click()
    await expectOrderPlaced(page)
    await expect(page.getByLabel('Order details')).toContainText('To pay on delivery')

    await page.getByRole('button', { name: 'Continue shopping' }).click()
    await page.getByRole('button', { name: 'Add to bag: Rann Bandhani' }).click()
    await page.getByRole('button', { name: /^Add to bag for/ }).click()
    await bagCount(page).click()
    await page.getByRole('link', { name: 'Go to checkout' }).click()
    await expect(page.getByRole('radio', { name: /^Cash on delivery/ })).toBeChecked()
  })

  test('a new address is checked, saved and used', async ({ page }) => {
    await page.getByRole('button', { name: 'Change address' }).click()
    await page.getByRole('button', { name: 'Add a new address' }).click()
    await page.getByRole('button', { name: 'Save and deliver here' }).click()
    await expect(page.getByLabel('Full name')).toBeFocused()
    await page.getByLabel('Full name').fill('Meera Shah')
    await page.getByLabel('Mobile number').fill('9812345678')
    await page.getByLabel('House, street and area').fill('12, Lotus Society, Alkapuri')
    await page.getByLabel('PIN code').fill('390007')
    await page.getByLabel('City').fill('Vadodara')
    await page.getByLabel('State').selectOption('Gujarat')
    await page.getByRole('button', { name: 'Save and deliver here' }).click()
    await expect(page.getByRole('region', { name: 'Deliver to' })).toContainText('12, Lotus Society')
  })
})

test('cash is refused from ₹5,000, with the reason', async ({ page }) => {
  await seedBag(page, [{ productId: 'mayil-kanjivaram' }])
  await page.goto('./checkout')
  await expect(page.getByRole('radio', { name: /^Cash on delivery/ })).toBeDisabled()
  await expect(page.getByText('Only for orders under ₹5,000. Yours is ₹5,499.')).toBeVisible()
})

test('checkout with an empty bag goes back to the bag', async ({ page }) => {
  await page.goto('./checkout')
  await expect(page).toHaveURL(/\/bag$/)
})
