// GitHub Pages has no rewrite rules. Copying index.html into a folder per route
// lets a refresh on /bag or /checkout load the app instead of a 404 page.
import { copyFileSync, mkdirSync } from 'node:fs'

for (const route of ['bag', 'coupons', 'checkout', 'success']) {
  mkdirSync(`dist/${route}`, { recursive: true })
  copyFileSync('dist/index.html', `dist/${route}/index.html`)
}
copyFileSync('dist/index.html', 'dist/404.html')
