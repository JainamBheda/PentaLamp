// Takes the screenshots in docs/screens and records the two halves of the demo video.
// Needs the production build running: npm run build && npm run preview -- --port 4173
// Usage: node scripts/capture.mjs screens
//        node scripts/capture.mjs desktop | phone <video folder>
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const SITE = 'http://localhost:4173/PentaLamp/'
const [mode, videoFolder] = process.argv.slice(2)

const saree = (productId, blouse = 'unstitched', quantity = 1) => ({ productId, blouse, quantity })
const BAG = [saree('gulaal-banarasi', '36'), saree('midnight-leheriya'), saree('aamras-mul', '38', 2)]

const pause = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000))

async function settle(page) {
  await page.waitForFunction(() => !document.querySelector('[aria-busy]'))
  await page.evaluate(async () => {
    await document.fonts.ready
    const visible = [...document.images].filter((image) => image.getBoundingClientRect().top < innerHeight)
    await Promise.all(visible.map((image) => image.decode().catch(() => {})))
    await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {})))
  })
}

async function takeScreens(browser) {
  await mkdir('docs/screens', { recursive: true })
  const devices = {
    desktop: { viewport: { width: 1440, height: 900 } },
    phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  }
  await Promise.all(
    Object.entries(devices).map(async ([device, options]) => {
      const context = await browser.newContext(options)
      const page = await context.newPage()
      const open = async (path) => {
        await page.goto(SITE + path)
        await settle(page)
      }
      const shoot = (name) => page.screenshot({ path: `docs/screens/${name}-${device}.jpg`, quality: 88 })

      await open('')
      await shoot('1-listing')
      await page.getByRole('button', { name: /^Kanjivaram/ }).click()
      await page.waitForFunction(() => document.querySelector('article')?.getBoundingClientRect().top < innerHeight * 0.75)
      await page.locator('#results-heading').evaluate((heading) => heading.closest('section').scrollIntoView({ behavior: 'instant' }))
      await settle(page)
      await shoot('1-listing-weave')

      await page.evaluate((lines) => {
        localStorage.setItem('pentalamp-bag', JSON.stringify({ state: { lines, couponCode: 'UTSAV600', wishlist: [] }, version: 1 }))
      }, BAG)
      await open('bag')
      await shoot('2-bag')
      await open('coupons')
      await shoot('3-coupons')
      await open('checkout')
      await page.getByRole('radio', { name: 'Google Pay', exact: true }).check()
      await settle(page)
      await shoot('4-checkout')
      await page.getByRole('button', { name: /^Pay ₹/ }).click()
      await page.getByRole('heading', { name: 'Order placed' }).waitFor()
      await settle(page)
      await shoot('5-success')
      await context.close()
    }),
  )
}

/** Records one window. The pauses are there so a person can follow along. */
async function record(browser, name, options, act) {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(SITE)
  await settle(page)
  await page.screencast.start({ path: `${videoFolder}/${name}.webm`, size: options.viewport, quality: 95 })
  await page.screencast.showActions({ duration: 700, style: { title: 'display: none', highlight: 'outline: none' } })
  const button = (label, exact = false) => page.getByRole('button', { name: label, exact })
  const radio = (label, exact = false) => page.getByRole('radio', { name: label, exact })
  try {
    await act({ page, button, radio })
  } finally {
    await page.screencast.stop()
    await context.close()
  }
  if (errors.length) throw new Error(errors.join('\n'))
}

const recordDesktop = (browser) =>
  record(browser, 'desktop', { viewport: { width: 1280, height: 720 } }, async ({ page, button, radio }) => {
    const bagLink = page.getByRole('banner').getByRole('link', { name: /bag/i })
    await pause(1.2)
    for (const weave of [/^Kasavu/, /^Paithani/, /^Banarasi/]) {
      await button(weave).hover()
      await pause(0.9)
    }
    await button(/^Banarasi/).click()
    await pause(1.6)
    await button('Save Firozi Banarasi').click()
    await pause(0.8)
    await button('Add to bag: Gulaal Banarasi').click()
    await pause(1.5)
    await radio('36').check()
    await pause(0.8)
    await button(/^Add to bag for/).click()
    await pause(1.5)
    await button('Clear filters').click()
    await page.getByLabel('Search sarees').pressSequentially('leheriya', { delay: 90 })
    await pause(1.2)
    await button('Add to bag: Midnight Leheriya').click()
    await pause(1)
    await button(/^Add to bag for/).click()
    await pause(1)
    await bagLink.click()
    await pause(2)

    await page.getByLabel('Blouse piece for Midnight Leheriya').selectOption('38')
    await pause(1)
    await button('One more').last().click()
    await pause(1.2)
    await button('Remove Midnight Leheriya').click()
    await pause(1.2)
    await button('Undo').click()
    await pause(1.5)
    await page.getByRole('link', { name: /Apply a coupon/ }).click()
    await pause(1.5)
    await page.getByLabel('Have a code?').pressSequentially('NAVRATRI25', { delay: 70 })
    await button('Apply', true).first().click()
    await pause(2)
    await button(/^Apply.*UTSAV600$/).click()
    await pause(2)
    await page.reload()
    await pause(1.5)
    await page.getByRole('link', { name: 'Go to checkout' }).click()
    await pause(2)

    await button('Change address').click()
    await pause(0.8)
    await radio(/work/).check()
    await pause(0.8)
    await button('Deliver here').click()
    await pause(0.8)
    await radio('6 pm to 9 pm').check()
    await pause(0.8)
    await radio('Enter UPI ID').check()
    await page.getByLabel('UPI ID', { exact: true }).pressSequentially('fail@upi', { delay: 90 })
    await pause(0.8)
    await button(/^Pay ₹/).click()
    await button('Pay another way').waitFor()
    await pause(2.2)
    await button('Pay another way').click()
    await pause(0.8)
    await radio(/^Card Visa/).check()
    await radio(/New card/).check()
    await pause(0.6)
    await page.getByLabel('Card number').click()
    await page.keyboard.type('4111111111111111', { delay: 80 })
    await page.keyboard.type('1230', { delay: 160 })
    await page.keyboard.type('123', { delay: 160 })
    await page.keyboard.type('Test Shopper', { delay: 60 })
    await pause(1)
    await button(/^Pay ₹/).click()
    await page.getByRole('heading', { name: 'Order placed' }).waitFor()
    await pause(3.4)
    await page.mouse.wheel(0, 500)
    await pause(2)
    await page.mouse.wheel(0, -500)
    await pause(0.8)
    await button('Continue shopping').click()
    await pause(1.5)
  })

const recordPhone = (browser) =>
  record(browser, 'phone', { viewport: { width: 390, height: 720 }, isMobile: true, hasTouch: true }, async ({ page, button, radio }) => {
    await pause(1.5)
    await button(/^Cotton/).click()
    await pause(1.8)
    await button('Add to bag: Aamras Mul').click()
    await pause(1.2)
    await radio('38').check()
    await pause(0.6)
    await button(/^Add to bag for/).click()
    await pause(1)
    await button('View bag').click()
    await pause(2.2)
    await button('One more').click()
    await pause(1.8)
    await page.getByRole('link', { name: 'Go to checkout' }).click()
    await pause(1.2)
    await radio(/^Cash on delivery/).check()
    await pause(1)
    await button(/View bill/).click()
    await pause(1.8)
    await button(/Hide bill/).click()
    await pause(0.6)
    await button(/^Place order/).click()
    await page.getByRole('heading', { name: 'Order placed' }).waitFor()
    await pause(4)
  })

const browser = await chromium.launch()
try {
  if (mode === 'screens') await takeScreens(browser)
  else if (mode === 'desktop') await recordDesktop(browser)
  else if (mode === 'phone') await recordPhone(browser)
  else throw new Error('Choose screens, desktop or phone.')
} finally {
  await browser.close()
}
