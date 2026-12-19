import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectOrderPlaced, payButton, seedBag } from './helpers'

const SCREENS = [
  { name: 'listing', path: './', heading: /Point at one/ },
  { name: 'bag', path: './bag', heading: 'Your bag' },
  { name: 'coupons', path: './coupons', heading: /coupon/i },
  { name: 'checkout', path: './checkout', heading: 'Checkout' },
  { name: 'success', path: './checkout', heading: 'Order placed' },
]

for (const { name, path, heading } of SCREENS) {
  test(`${name} is accessible, fits every width and always shows the footer`, async ({ page }) => {
    // Axe reads colours mid-animation as low contrast, so hold everything still.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await seedBag(page, [{ productId: 'phulwadi-bandhani', quantity: 2 }, { productId: 'anaar-handloom' }], 'DIYA200')
    await page.goto(path)
    if (name === 'success') {
      await page.getByRole('radio', { name: 'Google Pay', exact: true }).check()
      await payButton(page).click()
      await expectOrderPlaced(page)
    }
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    await expect(page.locator('[aria-busy]')).toHaveCount(0)

    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' | ')}`)).toEqual([])

    for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${name} at ${width}px`).toBeLessThanOrEqual(width)
      await expect(page.getByText(/Made with.*by Jainam Bheda/)).toBeInViewport()
    }
  })
}
