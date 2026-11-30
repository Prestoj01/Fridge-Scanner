import { expect, type Page } from '@playwright/test'

/** Opens the app with empty storage. */
export async function freshStart(page: Page): Promise<void> {
  await page.goto('./')
  await page.evaluate(() => {
    localStorage.clear()
    sessionStorage.clear()
  })
  await page.reload()
}

/** Types ingredients on the review step and shows built-in recipes. */
export async function findRecipes(page: Page, ingredients: string): Promise<void> {
  await page.getByRole('button', { name: 'Type your ingredients' }).click()
  await page.getByLabel('Ingredient name').fill(ingredients)
  await page.getByLabel('Ingredient name').press('Enter')
  await page.getByRole('button', { name: 'Find recipes' }).click()
  await expect(page.getByRole('heading', { level: 2, name: /recipes? for you/ })).toBeVisible()
}

/** The recipe card with this title. */
export function card(page: Page, title: string) {
  return page.locator('article.recipe-card').filter({
    has: page.getByRole('heading', { level: 3, name: title, exact: true }),
  })
}

/** In open cooking mode, steps through with the arrow key until the finish page. */
export async function cookToEnd(page: Page) {
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Get everything out.')).toBeVisible()
  await expect(async () => {
    await page.keyboard.press('ArrowRight')
    await expect(dialog.getByText('Dinner is')).toBeVisible({ timeout: 300 })
  }).toPass({ timeout: 15_000 })
  return dialog
}
