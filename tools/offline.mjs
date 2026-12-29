// Precache only the production files in this site, including both CSV downloads.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
const libraries = ['react', 'react-dom', 'scheduler', 'papaparse', 'lucide-react', '@fontsource-variable/geist']
const licenses = libraries.map(name => name + '\n\n' + readFileSync(join('node_modules', name, 'LICENSE'), 'utf8'))
writeFileSync(join(dist, 'notices.txt'), [readFileSync('LICENSE', 'utf8'), ...licenses].join('\n\n'))
const assets = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter(file => file.isFile() && file.name !== 'sw.js')
  .map(file => join(file.parentPath, file.name).slice(dist.length + 1).replaceAll('\\', '/'))
  .sort()
const worker = readFileSync('src/offline-worker.js', 'utf8')
const version = createHash('sha256').update(worker)
for (const path of assets) version.update(path).update(readFileSync(join(dist, path)))
const constants = `const version = '${version.digest('hex').slice(0, 16)}'
const files = ${JSON.stringify(assets, null, 2)}
`
writeFileSync(join(dist, 'sw.js'), constants + worker)
