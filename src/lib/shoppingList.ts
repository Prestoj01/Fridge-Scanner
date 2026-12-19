import { groupByAisle } from './aisles'
import { normalizeIngredientName } from './ingredients'
import { readStored, writeStored } from './storage'
import { isRecord } from './validate'

const KEY = 'shopping-list'
/** The most items the list holds. */
export const MAX_SHOPPING_ITEMS = 100
const MAX_NAME = 60

/** How a name is stored on the list: normalized and cut to a sane length. */
function listName(raw: string): string {
  return normalizeIngredientName(raw).slice(0, MAX_NAME).trim()
}

export interface ShoppingItem {
  id: string
  name: string
  checked: boolean
  /** The recipe that needed it, if any. */
  forRecipe: string | null
}

function parseList(value: unknown): ShoppingItem[] | null {
  if (!Array.isArray(value)) return null
  return value
    .flatMap((item): ShoppingItem[] => {
      if (!isRecord(item) || typeof item.id !== 'string' || typeof item.name !== 'string') return []
      const name = listName(item.name)
      if (name === '') return []
      return [
        {
          id: item.id,
          name,
          checked: item.checked === true,
          forRecipe: typeof item.forRecipe === 'string' ? item.forRecipe.slice(0, 120) : null,
        },
      ]
    })
    .slice(0, MAX_SHOPPING_ITEMS)
}

export function loadShoppingList(): ShoppingItem[] {
  return readStored(KEY, parseList) ?? []
}

export function storeShoppingList(items: readonly ShoppingItem[]): void {
  writeStored(KEY, items)
}

/**
 * Adds names that are not on the list yet, while there is room; re-opens ones
 * that were checked off.
 */
export function addToList(
  items: readonly ShoppingItem[],
  names: readonly string[],
  forRecipe: string | null,
): ShoppingItem[] {
  const next = [...items]
  for (const raw of names) {
    const name = listName(raw)
    if (name === '') continue
    const existing = next.findIndex((item) => item.name === name)
    const found = next[existing]
    if (found) {
      if (found.checked) next[existing] = { ...found, checked: false }
      continue
    }
    if (next.length >= MAX_SHOPPING_ITEMS) continue
    next.push({ id: crypto.randomUUID(), name, checked: false, forRecipe })
  }
  return next.slice(0, MAX_SHOPPING_ITEMS)
}

/**
 * True when some of these names are not on the list at all and the list has
 * no room left, so adding them would do nothing.
 */
export function noRoomFor(items: readonly ShoppingItem[], names: readonly string[]): boolean {
  if (items.length < MAX_SHOPPING_ITEMS) return false
  const listed = new Set(items.map((item) => item.name))
  return names.some((name) => {
    const cleaned = listName(name)
    return cleaned !== '' && !listed.has(cleaned)
  })
}

export function isOnList(items: readonly ShoppingItem[], names: readonly string[]): boolean {
  const open = new Set(items.filter((item) => !item.checked).map((item) => item.name))
  return names.every((name) => open.has(listName(name)))
}

/** Plain text for copying or sharing: open items, grouped by store aisle. */
export function listAsText(items: readonly ShoppingItem[]): string {
  const groups = groupByAisle(items.filter((item) => !item.checked))
  const lines = ['Shopping list']
  for (const group of groups) {
    lines.push('', group.aisle.toUpperCase(), ...group.items.map((item) => `• ${item.name}`))
  }
  return lines.join('\n')
}
