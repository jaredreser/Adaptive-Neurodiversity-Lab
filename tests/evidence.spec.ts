import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import Papa from 'papaparse'

function records(path: string) {
  const { data, errors } = Papa.parse<Record<string, string>>(readFileSync(path, 'utf8'), { header: true, skipEmptyLines: true })
  expect(errors).toEqual([])
  return data
}
const sources = records('data/evidence.csv')
const profiles = records('data/profiles.csv')
const attributes = records('data/attributes.csv')
const interpretations = records('data/interpretations.csv')

function coverage(p: typeof profiles[number], a: typeof attributes[number]) {
  const notes = sources.filter(s => s.profile_id === p.id && s.attribute_id === a.id)
  const proposed = p.focus_attributes.split(' ').includes(a.id)
  const fit = notes.some(n => n.fit === 'direct') ? 'direct' :
    notes.length ? 'related' : proposed ? 'proposed' : 'unreviewed'
  return {
    profile_id: p.id, profile: p.name, attribute_id: a.id, attribute: a.name, domain: a.domain,
    proposed: proposed ? 'yes' : 'no', coverage: fit, evidence_ids: notes.map(n => n.id).sort().join(' '),
  }
}

test('every study preserves the cited finding, limits, design and paper, including repeated papers', async ({ page }) => {
  await page.goto('/#/evidence')
  await expect(page.locator('article.study')).toHaveCount(sources.length)
  const displayed = await page.locator('article.study').evaluateAll(rows => rows.map(el => ({
    id: el.getAttribute('data-id'),
    title: el.querySelector('cite')?.textContent,
    finding: el.querySelector('.finding p')?.textContent,
    limitation: el.querySelector('.finding p + p')?.textContent,
    source_url: el.querySelector('a')?.getAttribute('href'),
    design: el.querySelector('.reference span')?.textContent,
    fit: el.querySelector('.match')?.textContent,
    citation: el.querySelector('.reference a')?.textContent,
  })))
  expect(displayed).toEqual(sources.map(s => ({
    id: s.id, title: s.title, finding: s.finding, limitation: 'Limit ' + s.limitation,
    source_url: s.source_url, design: s.design, fit: s.fit === 'direct' ? 'Direct match' : 'Related study',
    citation: s.first_author + ' · ' + s.year,
  })))
  await page.getByRole('searchbox').fill('34296179')
  const repeated = sources.filter(n => n.source_url.endsWith('/34296179/'))
  expect(repeated.length).toBeGreaterThan(1)
  await expect(page.getByRole('status')).toContainText(repeated.length + ' notes from 1 paper')
})

test('all working interpretations show the correct profile, follow-up test and deduplicated sources', async ({page}) => {
  test.setTimeout(60_000)
  await page.setViewportSize({width: 320, height: 720})
  await page.emulateMedia({reducedMotion: 'reduce'})
  await page.goto('/#/profiles')
  await expect(page.locator('.profile')).toHaveCount(profiles.length)
  for (const item of interpretations) {
    await page.goto('/#/profiles?q=' + item.profile_id + '&detail=' + item.profile_id)
    const reading = page.locator('dialog .interpretation')
    await expect(reading).toHaveAttribute('data-profile', item.profile_id)
    await expect(reading.locator(':scope > p').first()).toHaveText(item.interpretation)
    const urls = item.note_ids.split(' ').map(id => sources.find(s => s.id === id)!.source_url)
    expect(await reading.locator('.citations a').evaluateAll(links => links.map(a => a.getAttribute('href'))))
      .toEqual([...new Set(urls)])
    await reading.locator('summary').click()
    await expect(reading.locator('details p')).toHaveText(item.next_test)
    expect(await page.locator('dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
})

test('paired interpretations follow their profiles when swapped, changed and reopened', async ({page}) => {
  await page.setViewportSize({width: 375, height: 820})
  await page.goto('/#/compare/P020/P041?measure=A014')
  const pair = page.locator('.paired-interpretations')
  await pair.getByText('Compare working interpretations').click()
  await expect(page).toHaveURL(/measure=A014&interpretations=open$/)
  await expect(page.locator('.print-link')).toHaveAttribute('href',
    'https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/compare/P020/P041?measure=A014&interpretations=open')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.print-link')).toBeVisible()
  await expect(pair.getByText('Working interpretations', {exact: true})).toBeVisible()
  await page.emulateMedia({ media: 'screen' })
  await expect(pair.locator('h3')).toHaveText(['Borderline traits', 'Borderline personality disorder'])
  await page.getByRole('link', {name: 'Swap profiles'}).click()
  await expect(pair.locator('h3')).toHaveText(['Borderline personality disorder', 'Borderline traits'])
  await expect(pair.locator('.interpretation').first()).toContainText('ambiguous faces')
  await page.getByRole('button', {name: /Change profile, currently P020/}).click()
  await page.getByRole('dialog').getByRole('searchbox').fill('P002')
  await page.getByRole('dialog').locator('.related button').click()
  await expect(page).toHaveURL(/compare\/P041\/P002\?interpretations=open$/)
  await page.reload()
  await expect(pair.locator('.interpretation').first()).toBeVisible()
  await page.getByRole('navigation').getByText('About').click()
  await page.getByRole('navigation').getByText('Compare').click()
  await expect(pair.locator('.interpretation').last()).toBeVisible()
  await expect(pair.locator('h3')).toHaveText(['Borderline personality disorder', 'ADHD'])
  await expect(pair.locator('.interpretation').last()).toContainText('repetitive attention tests')
  const citations = pair.locator('.interpretation').last()
  await expect(citations.getByRole('link', {name: 'Groen (2020)'})).toHaveAttribute('href','https://pubmed.ncbi.nlm.nih.gov/33126147/')
  await expect(citations.getByRole('link', {name: 'Hupfeld (2019)'})).toHaveAttribute('href','https://pubmed.ncbi.nlm.nih.gov/30267329/')
  await pair.locator('summary').first().press('Enter')
  await expect(pair.locator('.interpretation').first()).toBeHidden()
  await expect(page).toHaveURL(/compare\/P041\/P002$/)
})

test('paired readings, proposal-only cells and no-study filters stay distinct', async ({ page }) => {
  await page.goto('/#/evidence?view=map&domain=Ecological+decisions')
  await page.getByRole('link', { name: /^ADHD · Foraging efficiency/ }).click()
  await expect(page).toHaveURL(/evidence\?profile=P002&attribute=A051$/)
  await expect(page.locator('.study-list')).toContainText('one-minute search')
  await expect(page.locator('.study-list')).toContainText('online foraging')
  await page.locator('.study').first().getByRole('button', { name: 'Foraging efficiency' }).click()
  await expect(page.getByRole('dialog')).toContainText('Count tokens')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toHaveCount(0)
  await page.goBack()
  await expect(page.locator('.coverage')).toBeVisible()
  await page.getByLabel('Domain', {exact: true}).selectOption('Social cognition')
  await page.locator('td[data-fit=proposed] a').first().click()
  await expect(page.locator('.cell-context')).toContainText('proposed')
  await expect(page.locator('.gap-test')).toContainText('Proposed test')
  await page.getByRole('link', { name: 'All open questions' }).click()
  await expect(page.locator('.questions article')).toHaveCount(records('data/open_questions.csv').length)
  const proposed = profiles.flatMap(p => attributes.filter(a => p.focus_attributes.split(' ').includes(a.id))
    .map(a => coverage(p, a)))
  await expect(page.locator('.questions strong')).toHaveText([
    proposed.filter(r => r.coverage === 'direct').length + ' have a direct match',
    proposed.filter(r => r.coverage === 'related').length + ' have related studies only',
  ])
  await page.getByRole('link', {name: 'Study notes', exact: true}).click()
  await page.getByRole('searchbox').fill('no such match')
  await expect(page.getByText('No matching study notes')).toBeVisible()
  await page.getByRole('button', { name: 'Show all study notes' }).click()
  await page.getByRole('button', { name: 'Threat responses' }).click()
  await page.getByLabel('All profiles').selectOption('Anxiety')
  await page.getByLabel('All matches').selectOption('Direct match')
  await expect(page.locator('.study-list')).toContainText('no')
  await expect(page.locator('.study-list')).toContainText('Silva')
  await expect(page.locator('.study .related')).toHaveCount(0)
  await page.reload()
  await expect(page.getByLabel('All profiles')).toHaveValue('Anxiety')
  await page.getByRole('button', { name: 'Clear all' }).click()
  await expect(page.locator('article.study')).toHaveCount(sources.length)
})

test('the offline CSV export and all twelve map domains agree with the source tables for all 3,600 pairs', async ({ page, context }) => {
  await page.goto('/#/about')
  await expect(page.getByText(/ready for offline use/)).toBeVisible()
  await context.setOffline(true)
  await page.goto('/#/evidence?view=map&domain=Memory')
  await page.reload()
  const expected = profiles.flatMap(p => attributes.map(a => coverage(p, a)))
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Full map CSV' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('evidence-map.csv')
  const key = (row: Record<string,string>) => row.profile_id + row.attribute_id
  const sort = (a: Record<string,string>, b: Record<string,string>) => key(a).localeCompare(key(b))
  const data = records(await file.path())
  expect(data).toHaveLength(3600)
  expect(data.sort(sort)).toEqual(expected.sort(sort))
  for (const domain of new Set(attributes.map(a => a.domain))) {
    await page.getByLabel('Domain', { exact: true }).selectOption(domain)
    await expect(page.getByRole('status')).toContainText(domain)
    const cells = await page.locator('.coverage td').evaluateAll(items =>
      items.map(item => [item.getAttribute('data-fit'), item.querySelector('a')?.getAttribute('href') || '']))
    expect(cells).toEqual(expected.filter(e => e.domain === domain).map(row =>
      [row.coverage, row.coverage === 'unreviewed' ? '' : '#/evidence?profile=' + row.profile_id + '&attribute=' + row.attribute_id]))
  }
})

test('navigation between detail, library, map topics and compare works on a narrow screen', async ({ page }) => {
  for (const width of [320, 375, 720, 768, 870, 1024]) {
    await page.setViewportSize({ width, height: 780 })
    for (const route of ['evidence?profile=P038', 'evidence?view=map&topic=Iterative+Updating']) {
      await page.goto('/#/' + route)
      await expect(page.locator('h1')).toHaveText('Evidence library')
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route + ' at ' + width).toBeLessThanOrEqual(width)
    }
  }
  await page.setViewportSize({ width: 375, height: 740 })
  await page.getByLabel('Hide empty rows').check()
  await expect(page.locator('tbody tr').first()).toBeVisible()
  await page.getByRole('link', {name:'Study notes', exact: true}).click()
  await expect(page.getByRole('button', {name:'Iterative Updating'})).toHaveAttribute('aria-pressed','true')
  await page.goto('/#/compare/P020/P041')
  const studies = page.locator('.paired-studies .short-studies')
  await expect(studies).toHaveCount(2)
  await expect(studies.locator('h4')).toHaveText(['Persistence', 'Persistence'])
  await expect(studies.first()).toContainText('students')
  await expect(studies.last()).toContainText('47 participants')
  await page.getByRole('button', {name: 'Selected notes'}).click()
  await expect(studies.first().locator('.short-study')).toHaveCount(2)
  await page.getByRole('button', {name: 'Compare notes on Persistence'}).click()
  await expect(page).toHaveURL(/measure=A014$/)
  await page.getByRole('link', {name: 'Swap profiles'}).click()
  await expect(page).toHaveURL(/P041\/P020\?measure=A014$/)
  await page.reload()
  await expect(studies.first()).toContainText('47 participants')
  await page.getByRole('link', {name: 'Swap profiles'}).click()
  await studies.first().getByRole('link', {name:/study note/}).click()
  await expect(page).toHaveURL(/evidence\?profile=P020$/)
  await page.locator('.study').first().getByRole('button', {name:'Borderline traits'}).click()
  await expect(page.getByRole('dialog').locator('.short-study')).toHaveCount(2)
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toHaveCount(0)
})
