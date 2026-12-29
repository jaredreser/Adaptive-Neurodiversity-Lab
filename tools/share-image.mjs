// Render a static link preview with the same local artwork and type as the site.
// Regenerate only when changing the artwork, typography or catalog totals.
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const data = (type, path) => 'data:' + type + ';base64,' + readFileSync(path).toString('base64')
const font = data('font/woff2', 'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')
const illustration = data('image/webp', 'src/brain.webp')
const logo = data('image/svg+xml', 'src/mark.svg')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, offline: true })
  await page.setContent(`<!doctype html><style>
    @font-face { font-family: Geist; font-weight: 100 900; src: url(${font}) }
    body { margin: 0; background: #080e18; color: #f3f6fc; font: 500 27px Geist; overflow: hidden }
    main { position: relative; padding: 88px 72px; height: 630px; box-sizing: border-box;
      background: radial-gradient(ellipse at 70% 34%, #0f253b, transparent 72%); isolation: isolate }
    .pattern { position: absolute; inset: 0; z-index: -2; mask-image: linear-gradient(90deg,transparent 15%,black);
      background-image: linear-gradient(to right,#74bdff11 1px,transparent 1px),linear-gradient(to bottom,#74bdff11 1px,transparent 1px);
      background-size: 48px 48px }
    .brain { width: 914px; position: absolute; top: 116px; left: 435px; mix-blend-mode: lighten;
      mask-image: radial-gradient(ellipse 50% 58%, black 55%,transparent 100%); z-index: -1 }
    .logo { width: 78px }
    h1 { font-size: 76px; line-height: 1.04; letter-spacing: -.05em; font-weight: 570; margin: 45px 0 }
    p { margin: 0; color: #b2bed0; font-weight: 430 }
    b { color: #60e4cd; font-weight: 570 }
  </style><main>
    <div class="pattern"></div>
    <img class="brain" src="${illustration}" alt="">
    <img class="logo" src="${logo}" alt="">
    <h1>Adaptive<br>Neurodiversity<br>Lab</h1>
    <p><b>50</b> profiles &nbsp; · &nbsp; <b>72</b> attributes &nbsp; · &nbsp; <b>12</b> domains</p>
  </main>`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'public/lab.jpg', type: 'jpeg', quality: 94 })
} finally {
  await browser.close()
}
