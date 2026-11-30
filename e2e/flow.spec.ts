import { expect, test } from '@playwright/test'
import { card, cookToEnd, findRecipes, freshStart } from './helpers'

test.beforeEach(async ({ page }) => {
  await freshStart(page)
})

test('finds recipes from typed ingredients and cooks one', async ({ page }) => {
  await findRecipes(page, 'eggs, spinach, tomato')
  const omelette = card(page, 'Spinach and tomato omelette')
  await expect(omelette.getByText('You have everything')).toBeVisible()

  await omelette.getByRole('button', { name: 'Start cooking' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Get everything out.')).toBeVisible()
  await dialog.getByRole('button', { name: /Let’s cook/ }).click()
  await expect(dialog.getByText('Step 1 of', { exact: false })).toBeVisible()
  await dialog.getByRole('button', { name: 'Back' }).click()

  // Arrow keys move between steps, all the way to the finish.
  await cookToEnd(page)
  await dialog.getByRole('button', { name: 'I made it' }).click()
  await expect(dialog.getByText('Badge earned: First plate')).toBeVisible()
  await dialog.getByRole('radio', { name: '5 stars' }).check()
  await page.keyboard.press('Escape')

  await expect(omelette.getByText('5/5')).toBeVisible()
  await expect(page.getByText(/No\. 02/)).toBeVisible()
})

test('remembers the list and preferences after a reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Type your ingredients' }).click()
  await page.getByLabel('Ingredient name').fill('lentils, carrot, onion')
  await page.getByLabel('Ingredient name').press('Enter')
  await page.getByRole('radio', { name: 'Vegan' }).check({ force: true })
  await page.reload()

  await expect(page.getByText('lentils, carrot, onion', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: /Continue/ }).click()
  await expect(page.getByRole('radio', { name: 'Vegan' })).toBeChecked()
})

test('switches units and keeps the choice', async ({ page }) => {
  await findRecipes(page, 'chicken, broccoli')
  const stirFry = card(page, 'Chicken and broccoli stir-fry')
  await stirFry.getByText('Ingredients and steps').click()
  await stirFry.getByRole('button', { name: 'Metric' }).click()
  await expect(stirFry.getByText('480 ml broccoli florets')).toBeVisible()
  await stirFry.getByRole('button', { name: 'US' }).click()
  await expect(stirFry.getByText('2 cups broccoli florets')).toBeVisible()
})

test('opens a shared recipe link', async ({ page, context }) => {
  await findRecipes(page, 'salmon, broccoli, lemon')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  // Use the copy fallback so the link lands on the clipboard.
  await page.evaluate(() => {
    Reflect.deleteProperty(Navigator.prototype, 'share')
  })
  await page.locator('.share-button', { hasText: 'Share' }).first().click()
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toContain('#recipe=')

  const shared = await context.newPage()
  await shared.goto(link)
  await expect(shared.getByText('Shared with you')).toBeVisible()
  await expect(shared.getByRole('heading', { level: 3 })).toHaveCount(1)
})
