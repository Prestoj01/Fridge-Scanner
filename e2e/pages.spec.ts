import { expect, test } from '@playwright/test'
import { card, cookToEnd, findRecipes, freshStart } from './helpers'

test.beforeEach(async ({ page }) => {
  await freshStart(page)
})

test('saves recipes and searches them', async ({ page }) => {
  await findRecipes(page, 'chicken, broccoli, eggs, spinach, tomato')
  await page.getByRole('button', { name: 'Save Chicken and broccoli stir-fry' }).click()
  await page.getByRole('button', { name: 'Save Spinach and tomato omelette' }).click()

  await page.getByRole('link', { name: /Saved/ }).click()
  await expect(page.getByRole('heading', { level: 3, name: 'Kitchen journal' })).toBeVisible()
  await page.getByRole('searchbox', { name: 'Search saved recipes' }).fill('omelette')
  await expect(page.getByText('Showing 1 of 2')).toBeVisible()
  await expect(card(page, 'Chicken and broccoli stir-fry')).toHaveCount(0)
})

test('groups the shopping list by aisle', async ({ page }) => {
  await page.goto('./#list')
  const input = page.getByRole('textbox', { name: 'Add to shopping list' })
  await input.fill('milk, lemons, rice, salmon')
  await input.press('Enter')

  const list = page.getByRole('group', { name: 'Shopping list' })
  await expect(list.getByRole('heading')).toHaveText([
    'Produce',
    'Meat and fish',
    'Dairy and eggs',
    'Pantry',
  ])
  await list.getByText('milk').click()
  await expect(page.getByText('3 to pick up.')).toBeVisible()
})

test('plans the week by dragging meals between days', async ({ page }) => {
  await findRecipes(page, 'chicken, broccoli, eggs, spinach, tomato')
  await page
    .getByRole('combobox', { name: 'Add Chicken and broccoli stir-fry to plan' })
    .selectOption({ label: 'Tomorrow' })

  await page.getByRole('link', { name: /Plan/ }).click()
  const tomorrow = page.getByRole('listitem', { name: 'Tomorrow' })
  const today = page.getByRole('listitem', { name: 'Today' })
  await expect(tomorrow.getByText('Chicken and broccoli stir-fry')).toBeVisible()

  await tomorrow.locator('.plan__meal').dragTo(today)
  await expect(today.getByText('Chicken and broccoli stir-fry')).toBeVisible()
  await expect(tomorrow.getByText('Nothing yet')).toBeVisible()
})

test('keeps leftovers and remakes them', async ({ page }) => {
  await findRecipes(page, 'lentils, carrot, onion')
  await card(page, 'Simple lentil soup').getByRole('button', { name: 'Start cooking' }).click()
  const dialog = await cookToEnd(page)
  await dialog.getByRole('button', { name: 'Save leftovers' }).click()
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Ingredients' }).click()
  const leftovers = page.getByRole('region', { name: 'Leftovers in your fridge' })
  await leftovers.getByRole('button', { name: 'Remake it' }).click()
  await expect(
    page.getByRole('button', { name: 'Use soon: leftover simple lentil soup' }),
  ).toHaveAttribute('aria-pressed', 'true')
})
