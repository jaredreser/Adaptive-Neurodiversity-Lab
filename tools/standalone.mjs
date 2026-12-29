// Build one portable copy with no dependency on a web server, SW or external asset host.
import { build } from 'vite'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const result = await build({
  mode: 'standalone',
  build: { write: false, assetsInlineLimit: () => true, cssCodeSplit: false },
})
const { output } = Array.isArray(result) ? result[0] : result
const html = output.find(file => file.fileName === 'index.html')
const js = output.filter(file => file.type === 'chunk')
const css = output.filter(file => file.fileName.endsWith('.css'))
if (!html || js.length !== 1 || css.length !== 1 || output.length !== 3) {
  throw new Error('Unexpected bundles. Verify that the entire site can be inlined.')
}
const notices = readFileSync('dist/notices.txt', 'utf8')
const safe = text => text.replace(/<\/script/gi, '<\\/script')
const page = html.source
  .replace(/<link rel="stylesheet"[^>]+>/, () => `<style>${css[0].source}</style>`)
  .replace(/<script type="module"[^>]+><\/script>/, () => `<script type="module">${safe(js[0].code)}</script>`)
  .replace('</body>', () => `<script type="text/plain" id="software-notices">${safe(notices)}</script></body>`)
mkdirSync('standalone', { recursive: true })
writeFileSync('standalone/Adaptive-Neurodiversity-Lab.html', page)
console.log('Saved standalone/Adaptive-Neurodiversity-Lab.html')
