import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import Papa from 'papaparse'

function parse(data: string) {
  const results = Papa.parse<Record<string, string>>(data, { header: true, skipEmptyLines: true })
  expect(results.errors).toEqual([])
  return results.data
}
const records = (name: string) => parse(readFileSync('data/' + name + '.csv', 'utf8'))
const all = records('ratings')
const studies = records('evidence')
const research = all.filter(r => r.basis === 'R')
const indirect = all.filter(r => r.basis === 'I')
const id = (r: Record<string, string>) => r.profile_id + '-' + r.attribute_id
const cells = (page: Page) => page.locator('.open-rating')
const score = (page: Page, key: string) => page.locator('.open-rating[data-id="' + key + '"]')

async function download(page: Page, name: string) {
  const saved = page.waitForEvent('download')
  await page.getByRole('button', { name, exact: true }).click()
  return readFileSync(await (await saved).path(), 'utf8')
}

async function checkWorkbook(page: Page) {
  const saved = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Excel workbook' }).click()
  const original = readFileSync('data/ratings-2026-12.xlsx')
  expect(readFileSync(await (await saved).path()).equals(original)).toBe(true)
}

test('all 3,600 scores, positions, codes and evidence filters match the source', async ({ page }) => {
  test.setTimeout(90_000)
  await page.goto('/#/ratings')
  await expect(page.getByRole('button', { name: /Research only/ })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: /All 72 columns/ }).click()
  await expect(cells(page)).toHaveCount(research.length)
  await expect(page.locator('td[data-basis=I],td[data-basis=S]')).toHaveCount(0)
  await page.getByRole('button', { name: /Include indirect/ }).click()
  await expect(cells(page)).toHaveCount(research.length + indirect.length)
  await expect(page.locator('td[data-basis=S]')).toHaveCount(0)
  await page.getByRole('button', { name: /All estimates/ }).click()
  await expect(cells(page)).toHaveCount(3600)
  const observed = await page.locator('.rating-table').evaluate(el => {
    const rows = [...(el as HTMLTableElement).rows]
    const attributes = [...rows[0].cells].map(c => c.querySelector('.code')?.textContent)
    return rows.slice(1).flatMap(row => [...row.cells].slice(1).map((cell, i) => [
      row.cells[0].querySelector('.code')?.textContent + '-' + attributes[i + 1],
      cell.querySelector('a')?.dataset.id, cell.querySelector('.score-badge')?.textContent, cell.dataset.basis,
    ]))
  })
  expect(observed).toEqual(all.map(r => [id(r), id(r), r.score + r.basis, r.basis]))
  await page.getByLabel('Jump to domain').selectOption('Arousal and recovery')
  await expect(page.locator('.rating-table th[scope=col] button').nth(66)).toBeInViewport()
  await page.locator('.rating-scroll').evaluate(el => { el.scrollLeft = 0 })
  await page.getByLabel('Jump to domain').selectOption('Arousal and recovery')
  await expect(page.locator('.rating-table th[scope=col] button').nth(67)).toBeInViewport()
  await page.getByLabel('Hide reference 5s').check()
  await expect(cells(page)).toHaveCount(all.filter(r => r.score !== '5').length)
  await page.getByLabel('Hide selection items').check()
  await expect(cells(page)).toHaveCount(all.filter(r => r.hypothesis === 'direction').length)
  await page.reload()
  await expect(page.getByLabel('Hide selection items')).toBeChecked()
  await expect(score(page, 'P001-A072')).toHaveCount(0)
})

test('the offline full and filtered downloads preserve sources and keep speculative cells out of research', async ({ page, context }) => {
  test.setTimeout(60_000)
  await page.goto('/#/about')
  await expect(page.getByText(/ready for offline use/)).toBeVisible()
  await context.setOffline(true)
  await checkWorkbook(page)
  expect(await download(page, 'Pair coverage CSV')).toEqual(readFileSync('data/pair_coverage.csv', 'utf8'))
  const long = parse(await download(page, 'All ratings and sources CSV'))
  const coded = parse(await download(page, 'Coded matrix CSV'))
  const sparse = await download(page, 'Research-only CSV')
  expect(sparse).toEqual(readFileSync('data/research_only.csv', 'utf8'))
  const byNote = new Map(studies.map(s => [s.id, s.source_url]))
  const matrices = new Map(coded.map(r => [r.profile_id, r]))
  expect(coded).toHaveLength(50)
  expect(long).toHaveLength(3600)
  expect(long.filter(r => r.research_score)).toHaveLength(research.length)
  const invalid = all.filter((r, i) => {
    const x = long[i]
    return !Object.keys(r).every(k => x[k] === r[k]) ||
      x.research_score !== (r.basis === 'R' ? r.score : '') ||
      x.source_urls !== r.note_ids.split(' ').filter(Boolean).map(k => byNote.get(k)).join(' ') ||
      matrices.get(r.profile_id)![r.attribute_id] !== r.score + r.basis
  })
  expect(invalid).toEqual([])
  await page.goto('/#/ratings?profile=P002&scope=all')
  await page.reload()
  await expect(cells(page)).toHaveCount(72)
  await page.getByLabel('Hide reference 5s').check()
  const partial = parse(await download(page, 'Export view'))
  expect(partial.map(id)).toEqual(all.filter(r => r.profile_id === 'P002' && r.score !== '5').map(id))
})

test('print by domain preserves all visible scores, filters and evidence links', async ({ page }) => {
  test.setTimeout(60_000)
  for (const scope of ['all', 'research']) {
    await page.goto('/#/ratings?domain=all&scope=' + scope)
    const expected = scope === 'all' ? all : research
    await expect(cells(page)).toHaveCount(expected.length)
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')))
    await page.emulateMedia({ media: 'print' })
    const pages = page.locator('.domain-pages')
    await expect(pages.getByRole('table')).toHaveCount(12)
    await expect(page.locator('.rating-scroll')).toBeHidden()
    const values = await pages.locator('td a').evaluateAll(links => links.map(link => [
      new URLSearchParams((link as HTMLAnchorElement).hash.split('?')[1]).get('cell'), link.textContent,
    ]))
    expect(Object.fromEntries(values)).toEqual(Object.fromEntries(expected.map(r => [id(r), r.score + r.basis])))
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
    await page.emulateMedia({ media: 'screen' })
    await expect(page.locator('.rating-scroll')).toBeVisible()
    await expect(pages).toHaveCount(0)
  }
})

test('each detail distinguishes direct support, indirect extrapolation, other findings and assumptions', async ({ page }) => {
  const dialog = page.getByRole('dialog')
  for (const key of ['P007-A063', 'P001-A003', 'P002-A051', 'P001-A004', 'P001-A006', 'P002-A046', 'P001-A072', 'P002-A001']) {
    const item = all.find(r => id(r) === key)!
    await page.goto('/#/ratings?scope=all&profile=' + item.profile_id + '&cell=' + key)
    await expect(dialog).toContainText(item.rationale)
    await expect(dialog.locator('.score-badge')).toHaveText(item.score + item.basis)
    const cited = item.note_ids.split(' ').filter(Boolean).map(k => studies.find(s => s.id === k)!)
    const others = studies.filter(s => s.profile_id === item.profile_id && s.attribute_id === item.attribute_id && !cited.includes(s))
    const displayed = await dialog.locator('.short-study').evaluateAll(articles => articles.map(article =>
      [article.getAttribute('data-note'), article.querySelector('a')?.getAttribute('href'),
        article.querySelector('.finding p + p')?.textContent]))
    expect(displayed).toEqual([...cited, ...others].map(n => [n.id, n.source_url, 'Limit ' + n.limitation]))
    if (item.basis === 'R') await expect(dialog).toContainText('Support for the direction')
    else await expect(dialog).toContainText('Speculative.')
    if (item.hypothesis === 'selection') await expect(dialog).toContainText('helps define the example')
    if (item.hypothesis === 'reference') await expect(dialog).toContainText('cannot establish equivalence')
    if (cited.some(n => n.attribute_id !== item.attribute_id)) await expect(dialog).toContainText('another attribute')
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(page).not.toHaveURL(/cell=/)
  }
})

test('keyboard, share links, domain filters, no results and modal history', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#/ratings?scope=all&domain=Sensory+processing')
  const first = score(page, 'P001-A001')
  await first.focus()
  await page.keyboard.press('ArrowRight')
  await expect(score(page, 'P001-A002')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  const focused = score(page, 'P002-A002')
  await expect(focused).toBeFocused()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', {name: 'Copy link'}).click()
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toBe(page.url())
  await page.keyboard.press('Escape')
  await expect(focused).toBeFocused()
  await page.goForward()
  await expect(dialog).toContainText('Auditory discrimination')
  await page.goBack()
  await page.getByLabel('Domain or topic').selectOption('Iterative Updating')
  await expect(cells(page)).toHaveCount(400)
  await page.keyboard.press('/')
  const box = page.getByRole('searchbox')
  await expect(box).toBeFocused()
  await box.fill('No such profile')
  await expect(page.getByText('No matching rows')).toBeVisible()
  await page.getByText('Clear search and group').click()
  await box.fill('P003')
  await expect(cells(page)).toHaveCount(8)
  await page.getByRole('button', { name: /By attribute/ }).click()
  await page.getByLabel('Attribute', { exact: true }).selectOption('Statistical learning')
  await expect(cells(page)).toHaveCount(50)
  await expect(score(page, 'P007-A063')).toContainText('frequency')
  await page.goto('/#/ratings?profile=P002&cell=P002-A001')
  await expect(dialog).toHaveCount(0)
})

test('compare is linked to the correct pair and measures support on both sides', async ({ page }) => {
  await page.goto('/#/compare/P001/P002')
  await page.getByRole('link', { name: /72 estimated ratings/ }).click()
  await expect(cells(page)).toHaveCount(144)
  const overlap = research.filter(r => r.profile_id === 'P001' &&
    research.some(other => other.attribute_id === r.attribute_id && other.profile_id === 'P002'))
  await page.getByRole('button', {name: /Research only/}).click()
  await page.getByLabel('Paired rows only').check()
  await expect(cells(page)).toHaveCount(2 * overlap.length)
  await expect(page.locator('.rating-table tbody tr')).toHaveCount(overlap.length)
  await expect(page.locator('.rating-comparison')).toContainText('Both profiles have research support for ' + overlap.length)
  await page.getByLabel('First profile').selectOption('ADHD')
  await expect(page.getByLabel('Add second profile')).toHaveValue('Autism')
  await page.getByLabel('Add second profile').selectOption('Histrionic traits')
  await expect(page.getByText('No estimates meet these filters')).toBeVisible()
  await page.getByText('Show all estimates here').click()
  await expect(cells(page)).toHaveCount(144)
  await page.getByRole('link', { name: 'Compare questions and studies' }).click()
  await expect(page.locator('.choose b')).toHaveText(['ADHD', 'Histrionic traits'])
  await page.goto('/#/profiles?detail=P004')
  await page.getByRole('link', {name: 'Explore 72 estimated ratings'}).click()
  await expect(cells(page)).toHaveCount(72)
  await expect(page.locator('.rating-status h2')).toHaveText('Dyslexia')
  await page.goto('/#/attributes?detail=A001')
  await page.getByRole('link', {name: /50 profiles/}).click()
  await expect(cells(page)).toHaveCount(50)
})

test('all estimates, task evidence and downloads are available from one offline HTML file', async ({ page, context }) => {
  await context.setOffline(true)
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await page.setContent(readFileSync('standalone/Adaptive-Neurodiversity-Lab.html', 'utf8'))
  await page.getByRole('navigation').getByText('Ratings').click()
  await page.getByRole('button', {name: /All estimates/}).click()
  await page.getByRole('button', {name: 'By profile'}).click()
  await page.getByLabel('First profile').selectOption('Tourette syndrome')
  await score(page, 'P007-A063').click()
  await expect(page.getByRole('dialog')).toContainText('learning the specific order')
  await page.keyboard.press('Escape')
  await checkWorkbook(page)
  const saved = await download(page, 'Research-only CSV')
  expect(saved).toEqual(readFileSync('data/research_only.csv', 'utf8'))
  expect(errors).toEqual([])
})

test('mobile, tablet, large text labels and offscreen columns stay inside their containers', async ({ page }) => {
  test.setTimeout(60_000)
  for (const width of [320, 375, 425, 501, 768, 826, 920, 1024, 1200, 1536]) {
    await page.setViewportSize({width, height: 740})
    for (const route of ['?scope=all&topic=Iterative+Updating', '?profile=P038&with=P039&scope=all', '?profile=P038&scope=all&cell=P038-A064']) {
      await page.goto('/#/ratings' + route)
      await expect(page.locator('.rating-table')).toBeVisible()
      if (route.includes('cell=')) await expect(page.getByRole('dialog')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      expect.soft(await page.evaluate(() => document.body.scrollWidth <= innerWidth &&
        [...document.querySelectorAll('dialog')].every(d => d.scrollWidth <= d.clientWidth)), String(width) + route).toBe(true)
    }
  }
})

for (const theme of ['light', 'dark']) {
  test('ratings and supporting studies meet WCAG A and AA checks in ' + theme, async ({ page }) => {
    test.setTimeout(60_000)
    await page.addInitScript(t => localStorage.setItem('anl-theme', t), theme)
    for (const route of ['', '?scope=all&profile=P002', '?scope=all&attribute=A013', '?scope=all&profile=P001&cell=P001-A003', '?scope=all&profile=P038&with=P039']) {
      await page.goto('/#/ratings' + route)
      await expect(page.locator('.rating-table')).toBeVisible()
      if (route.includes('cell=')) await expect(page.getByRole('dialog')).toBeVisible()
      const result = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
      expect.soft(result.violations.map(v => [v.id, v.nodes[0].html, v.nodes[0].failureSummary]), route).toEqual([])
    }
  })
}
