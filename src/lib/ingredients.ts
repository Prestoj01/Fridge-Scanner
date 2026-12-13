import type { Ingredient } from '../types'

/** The most ingredients the list holds; the saved list is cut to this on load too. */
export const MAX_INGREDIENTS = 60
/** Longer names are cut, as they are when the saved list is loaded. */
export const MAX_INGREDIENT_NAME = 60

/** Trims, collapses inner whitespace, and lowercases an ingredient name. */
export function normalizeIngredientName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase()
}

/**
 * Returns a new list with the ingredients added, skipping blanks and names
 * already present, and stopping once the list is full. Returns the same list
 * if nothing was added.
 */
export function addIngredients(
  list: readonly Ingredient[],
  rawNames: readonly string[],
  source: Ingredient['source'],
): readonly Ingredient[] {
  const known = new Set(list.map((item) => item.name))
  const added: Ingredient[] = []
  for (const rawName of rawNames) {
    if (list.length + added.length >= MAX_INGREDIENTS) break
    const name = normalizeIngredientName(rawName).slice(0, MAX_INGREDIENT_NAME).trim()
    if (name === '' || known.has(name)) continue
    known.add(name)
    added.push({ id: crypto.randomUUID(), name, source })
  }
  return added.length === 0 ? list : [...list, ...added]
}
