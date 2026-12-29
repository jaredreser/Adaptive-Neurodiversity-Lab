import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import Papa from 'papaparse'

interface Row {
  id: string
  name: string
  research_question: string
  focus_attributes: string
  background_url: string
}

test('every distinct profile pairing reproduces the proposed links, questions and sources', async ({page}) => {
  test.setTimeout(120_000)
  const rows = Papa.parse<Row>(readFileSync('data/profiles.csv', 'utf8'), {
    header: true, skipEmptyLines: true,
  }).data
  await page.goto('/#/compare/P002/P001')
  await expect(page.locator('tbody')).toBeVisible()
  // Traverse real hash links in one browser tab, avoiding a round trip per cell.
  const count = await page.evaluate(async profiles => {
    let pairs = 0
    for (const [index, a] of profiles.entries()) {
      for (const b of profiles.slice(index + 1)) {
        const url = '#/compare/' + a.id + '/' + b.id
        await new Promise<void>(resolve => {
          window.addEventListener('hashchange', () => resolve(), {once: true})
          location.replace(url)
        })
        const columns = document.querySelectorAll('.comparison')
        const measures = new Set((a.focus_attributes + ' ' + b.focus_attributes).split(' '))
        for (const [i, p] of [a,b].entries()) {
          const column = columns[i]
          if (column.querySelector('.choose b')?.textContent !== p.name ||
            column.querySelector('.question p')?.textContent !== p.research_question ||
            column.querySelector('a')?.getAttribute('href') !== p.background_url) {
            throw new Error('Mismatched profile ' + p.id + ' at ' + url)
          }
        }
        for (const row of document.querySelectorAll('tbody tr')) {
          const id = row.querySelector('small')!.textContent!.slice(0,4)
          if (!measures.delete(id)) throw new Error('Unexpected measure ' + id + ' at ' + url)
          for (const [i, p] of [a,b].entries()) {
            const expected = p.focus_attributes.split(' ').includes(id) ? 'Proposed' : 'Unlisted'
            if (row.querySelectorAll('td')[i].textContent !== expected) {
              throw new Error('Mismatched link ' + p.id + ' / ' + id + ' at ' + url)
            }
          }
        }
        if (measures.size) throw new Error('Missing measures at ' + url)
        pairs++
      }
    }
    return pairs
  }, rows)
  expect(count).toBe(1225)
})
