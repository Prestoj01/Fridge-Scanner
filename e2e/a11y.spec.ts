import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { expect, test, type Page } from '@playwright/test'
import { findRecipes, freshStart } from './helpers'

const require = createRequire(import.meta.url)
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

/** Runs axe in the page, including color contrast, which jsdom cannot check. */
async function violations(page: Page): Promise<string[]> {
  await page.addScriptTag({ content: axeSource })
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Document) => Promise<AxeResult> } })
      .axe
    interface AxeResult {
      violations: { id: string; nodes: { target: string[] }[] }[]
    }
    const result = await axe.run(document)
    return result.violations.map(
      (violation) =>
        `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
    )
  })
}

for (const scheme of ['light', 'dark'] as const) {
  test(`every page passes axe in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await freshStart(page)
    expect(await violations(page)).toEqual([])

    await findRecipes(page, 'chicken, broccoli, eggs')
    expect(await violations(page)).toEqual([])

    for (const hash of ['#saved', '#list', '#plan']) {
      await page.goto(`./${hash}`)
      await expect(page.getByRole('heading', { level: 2 })).toBeVisible()
      expect(await violations(page)).toEqual([])
    }
  })
}
