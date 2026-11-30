import { expect, test, type Page } from '@playwright/test'
import { card, findRecipes, freshStart } from './helpers'

/**
 * Screenshot comparisons of the main screens. Baselines live in
 * e2e/__screenshots__ and are made on Linux in CI, because fonts render
 * differently on each operating system. CI creates any that are missing and
 * commits them; run the workflow with "update snapshots" after an intended
 * design change. Elsewhere these tests are skipped.
 */
test.skip(process.platform !== 'linux', 'Visual baselines are made on Linux in CI')

test.skip(({ isMobile }) => !isMobile, 'One viewport keeps the baselines small')

/** Hides anything that changes from day to day. */
function changing(page: Page) {
  return [page.locator('.masthead__date')]
}

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(400)
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} mode`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await freshStart(page)
    })

    test('start screen', async ({ page }) => {
      await settle(page)
      await expect(page).toHaveScreenshot(`start-${scheme}.png`, { mask: changing(page) })
    })

    test('review step', async ({ page }) => {
      await page.getByRole('button', { name: 'Type your ingredients' }).click()
      await page.getByLabel('Ingredient name').fill('chicken, broccoli, garlic, rice')
      await page.getByLabel('Ingredient name').press('Enter')
      await page.getByLabel('Ingredient name').blur()
      await settle(page)
      await expect(page).toHaveScreenshot(`review-${scheme}.png`, {
        fullPage: true,
        mask: changing(page),
      })
    })

    test('recipe card', async ({ page }) => {
      await findRecipes(page, 'chicken, broccoli, garlic, rice')
      const stirFry = card(page, 'Chicken and broccoli stir-fry')
      await settle(page)
      await expect(stirFry).toHaveScreenshot(`recipe-card-${scheme}.png`)
    })

    test('cooking mode', async ({ page }) => {
      await findRecipes(page, 'eggs, spinach, tomato')
      await card(page, 'Spinach and tomato omelette')
        .getByRole('button', { name: 'Start cooking' })
        .click()
      await expect(page.getByRole('dialog').getByText('Get everything out.')).toBeVisible()
      await settle(page)
      await expect(page).toHaveScreenshot(`cooking-${scheme}.png`)
    })

    test('shopping list', async ({ page }) => {
      await page.goto('./#list')
      const input = page.getByRole('textbox', { name: 'Add to shopping list' })
      await input.fill('milk, lemons, rice, salmon, soy sauce')
      await input.press('Enter')
      await input.blur()
      await settle(page)
      await expect(page).toHaveScreenshot(`shopping-${scheme}.png`, {
        fullPage: true,
        mask: changing(page),
      })
    })
  })
}
