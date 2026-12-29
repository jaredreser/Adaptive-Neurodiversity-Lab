import { test, expect } from '@playwright/test'
import { alarmCrossover, alertOutcomes, patchCrossover, patchReturn, residualInfluence } from '../src/models'

test('patch returns account for every harvest and travel, with one crossover at each depletion level', () => {
  expect(patchReturn(2, 25, 1).yieldPerVisit).toBe(17.5)
  for (let depletion = 5; depletion <= 60; depletion += 5) {
    const threshold = patchCrossover(depletion)
    expect(threshold).toBeGreaterThan(0)
    expect(patchReturn(2, depletion, threshold).rate).toBeCloseTo(patchReturn(6, depletion, threshold).rate, 9)
    for (let travel = 0; travel <= 12; travel += 0.5) {
      const short = patchReturn(2, depletion, travel)
      const long = patchReturn(6, depletion, travel)
      // Independent check via a finite geometric series.
      expect(long.rate).toBeCloseTo(10 * (1 - (1 - depletion / 100) ** 6) / (depletion / 100) / (6 + travel), 9)
      expect(short.rate > long.rate).toBe(travel < threshold)
    }
  }
})

test('alert rules see the same 1,000 encounters and switch cost order at the expected frequency', () => {
  for (let cost = 1; cost <= 50; cost++) {
    const threshold = alarmCrossover(cost)
    expect(alertOutcomes(threshold, cost, true).cost).toBeCloseTo(alertOutcomes(threshold, cost, false).cost, 9)
    for (let rate = 0; rate <= 50; rate++) {
      const either = alertOutcomes(rate, cost, true)
      const clear = alertOutcomes(rate, cost, false)
      if (either.hits + either.misses !== rate * 10 || clear.hits + clear.misses !== rate * 10 ||
        either.falseAlarms - clear.falseAlarms !== (100 - rate) * 2 ||
        either.cost - clear.cost !== (100 - rate - rate * cost) * 2) {
        throw new Error('Inconsistent outcomes at cost ' + cost + ' with ' + rate + '% hazards')
      }
    }
  }
})

test('time and intervening updates are independent in the illustration', () => {
  expect(residualInfluence(4,6)).toEqual({byTime: 50, byUpdates: 50})
  expect(residualInfluence(8,6)).toEqual({byTime: 50, byUpdates: 25})
  expect(residualInfluence(4,12)).toEqual({byTime: 25, byUpdates: 50})
})

test('each interactive model supports keyboard changes, linked readings and repeatable URLs offline', async ({page, context}) => {
  await page.goto('/#/about')
  await expect(page.getByText(/ready for offline use/)).toBeVisible()
  await context.setOffline(true)
  await page.getByRole('navigation').getByText('Models').click()
  const values = page.locator('.predictions strong')
  await expect(values).toHaveText(['5.83 units/min','4.7 units/min'])
  await page.getByRole('slider', { name: 'Travel time' }).press('End')
  await expect(page).toHaveURL(/travel=12/)
  await expect(page.locator('.model-reading')).toContainText('staying longer')
  await page.getByRole('link', {name: 'Threat detection'}).click()
  await expect(page.locator('.alarm-counts tbody tr').first().locator('td')).toHaveText(['45','5','285'])
  await page.getByRole('slider', { name: 'Cost of a missed snake' }).press('End')
  await expect(page.locator('.model-reading')).toContainText('Acting on ambiguous cues')
  await page.getByRole('button', { name: 'Reset values' }).click()
  await expect(page.locator('.model-reading')).toContainText('Waiting for clear cues')
  await page.getByRole('link', {name: 'Memory updating'}).click()
  await expect(values).toHaveText(['50%', '50%'])
  const updates = page.getByRole('slider', { name: 'Intervening updates' })
  await updates.press('End')
  await expect(values).toHaveText(['50%', '12.5%'])
  await page.getByRole('slider', {name:'Elapsed time'}).press('ArrowRight')
  await page.reload()
  await expect(page).toHaveURL(/case=updating&updates=12&delay=7$/)
  await expect(values).toHaveText(['44.54%', '12.5%'])
  await page.getByRole('button', { name: 'Persistence' }).click()
  await expect(page.getByRole('dialog')).toContainText('A014')
  await page.keyboard.press('Escape')
  await expect(updates).toHaveValue('12')
  await page.getByText('Study notes on Iterative Updating').click()
  await expect(page.locator('.study').first()).toBeVisible()
  await page.getByText('Try the model').click()
  await expect(values).toHaveText(['50%', '50%'])
})

test('invalid model settings fall back to defaults and the plot stays inside the phone viewport', async ({page}) => {
  await page.goto('/#/models?case=updating&delay=-8&updates=Infinity')
  await expect(page.locator('.predictions strong')).toHaveText(['50%', '50%'])
  for (const type of ['foraging','threat','updating']) {
    for (const width of [320, 366, 390, 756, 918, 1041, 1151]) {
      await page.setViewportSize({width, height: 780})
      await page.goto('/#/models?case=' + type + '&penalty=50&hazards=50')
      await expect(page.locator('.models [aria-current]')).toHaveAttribute('href','#/models?case=' + type)
      await page.evaluate(() => document.fonts.ready)
      const dimensions = await page.evaluate(() => ({
        page: document.documentElement.scrollWidth,
        right: document.querySelector('.plot-lines')!.getBoundingClientRect().right,
        nav: document.querySelector('nav')!.getBoundingClientRect().right,
      }))
      expect(Math.max(...Object.values(dimensions)), type + ' at ' + width).toBeLessThanOrEqual(width)
    }
  }
})
