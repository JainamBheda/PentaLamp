import { expect, test, type Page } from '@playwright/test'

const resultCount = (page: Page, text: string | RegExp) => page.getByRole('status').filter({ hasText: text })

const prices = (page: Page) =>
  page
    .locator('article strong')
    .allTextContents()
    .then((all) => all.map((text) => Number(text.replace(/\D/g, ''))))

test('sorts by price both ways', async ({ page }) => {
  await page.goto('./')
  await expect(resultCount(page, '32 sarees')).toBeVisible()
  for (const [label, direction] of [
    [/low to high/i, 1],
    [/high to low/i, -1],
  ] as const) {
    const option = page.getByLabel('Sort by').getByRole('option', { name: label })
    await page.getByLabel('Sort by').selectOption((await option.getAttribute('value'))!)
    const shown = await prices(page)
    expect(shown).toHaveLength(32)
    expect(shown).toEqual([...shown].sort((a, b) => (a - b) * direction))
  }
})

test('filters live in the link, and an empty result offers a way out', async ({ page }) => {
  await page.goto('./?weave=paithani')
  await expect(resultCount(page, /^2 sarees$/)).toBeVisible()
  await page.getByLabel('Search sarees').fill('zzz')
  await expect(page.getByRole('heading', { name: 'Nothing folded like that' })).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).last().click()
  await expect(resultCount(page, '32 sarees')).toBeVisible()
})

test('hearts save a saree across a refresh', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Save Gulaal Banarasi' }).click()
  await page.reload()
  await page.getByRole('banner').getByRole('link', { name: /saved|wishlist/i }).click()
  await expect(page.getByRole('heading', { name: 'Saved sarees' })).toBeVisible()
  await expect(resultCount(page, /^1 saree$/)).toBeVisible()
})

test('shows skeletons first, and recovers when the catalogue fails', async ({ page }) => {
  let isOnline = false
  let dropConnection = () => {}
  const dropped = new Promise<void>((resolve) => (dropConnection = resolve))
  await page.route('**/api/products.json', async (route) => {
    if (isOnline) return route.continue()
    await dropped
    return route.abort()
  })
  await page.goto('./')
  await expect(page.getByText('Loading sarees')).toBeAttached()
  dropConnection()
  await expect(page.getByRole('heading', { name: 'The shelf didn’t load' })).toBeVisible()
  isOnline = true
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(resultCount(page, '32 sarees')).toBeVisible()
})
