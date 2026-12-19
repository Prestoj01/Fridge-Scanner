import { afterEach, describe, expect, it } from 'vitest'
import {
  addOutcome,
  addToList,
  isOnList,
  listAsText,
  loadShoppingList,
  MAX_SHOPPING_ITEMS,
  noRoomFor,
  storeShoppingList,
} from './shoppingList'

afterEach(() => {
  localStorage.clear()
})

describe('shopping list', () => {
  it('adds new items once, normalized', () => {
    const list = addToList([], ['Soy Sauce', 'soy  sauce', 'Garlic'], 'Stir-fry')
    expect(list.map((item) => [item.name, item.forRecipe])).toEqual([
      ['soy sauce', 'Stir-fry'],
      ['garlic', 'Stir-fry'],
    ])
  })

  it('re-opens checked items instead of duplicating them', () => {
    const [first] = addToList([], ['garlic'], null)
    if (!first) throw new Error('expected an item')
    const list = addToList([{ ...first, checked: true }], ['Garlic'], null)
    expect(list).toEqual([{ ...first, checked: false }])
  })

  it('stops adding new items when full, but still re-opens checked ones', () => {
    const names = Array.from({ length: MAX_SHOPPING_ITEMS }, (_, i) => `item ${String(i)}`)
    const full = addToList([], names, null)
    expect(full).toHaveLength(MAX_SHOPPING_ITEMS)
    expect(addToList(full, ['lemons'], null)).toHaveLength(MAX_SHOPPING_ITEMS)
    const [first, ...rest] = full
    if (!first) throw new Error('expected an item')
    const reopened = addToList([{ ...first, checked: true }, ...rest], ['item 0'], null)
    expect(reopened[0]?.checked).toBe(false)
  })

  it('cuts long names to the length a reload keeps', () => {
    const long = 'a'.repeat(80)
    const list = addToList([], [long], null)
    expect(list[0]?.name).toHaveLength(60)
    expect(isOnList(list, [long])).toBe(true)
    storeShoppingList(list)
    expect(loadShoppingList()).toEqual(list)
  })

  it('knows when a recipe’s items are already on the list', () => {
    const list = addToList([], ['garlic', 'pasta'], null)
    expect(isOnList(list, ['Garlic'])).toBe(true)
    expect(isOnList(list, ['garlic', 'basil'])).toBe(false)
  })

  it('knows when a full list has no room for new items', () => {
    const names = Array.from({ length: MAX_SHOPPING_ITEMS }, (_, i) => `item ${String(i)}`)
    const full = addToList([], names, null)
    expect(noRoomFor(full, ['basil'])).toBe(true)
    // Names already listed (even checked off) need no room: they are re-opened.
    const checked = full.map((item, i) => (i === 0 ? { ...item, checked: true } : item))
    expect(noRoomFor(checked, ['Item 0'])).toBe(false)
    expect(noRoomFor(full, ['  '])).toBe(false)
    expect(noRoomFor(full.slice(1), ['basil'])).toBe(false)
  })

  it('reports typed names that were already listed or did not fit', () => {
    const names = Array.from({ length: MAX_SHOPPING_ITEMS - 1 }, (_, i) => `item ${String(i)}`)
    const list = addToList([], ['milk', ...names.slice(1)], null)
    const typed = ['Milk', 'lemons', 'rice', 'rice', ' ']
    expect(addOutcome(list, typed)).toEqual({ alreadyListed: ['milk'], noRoom: ['rice'] })
    // The outcome matches what addToList really does.
    const next = addToList(list, typed, null)
    expect(next.map((item) => item.name)).toContain('lemons')
    expect(next.map((item) => item.name)).not.toContain('rice')
  })

  it('does not report checked-off names, which are re-opened', () => {
    const list = addToList([], ['milk'], null).map((item) => ({ ...item, checked: true }))
    expect(addOutcome(list, ['milk'])).toEqual({ alreadyListed: [], noRoom: [] })
  })

  it('formats open items as text and persists', () => {
    const list = addToList([], ['garlic', 'pasta'], null)
    const [garlic, pasta] = list
    if (!garlic || !pasta) throw new Error('expected items')
    expect(listAsText([garlic, { ...pasta, checked: true }])).toBe(
      'Shopping list\n\nPRODUCE\n• garlic',
    )
    expect(listAsText(list)).toBe('Shopping list\n\nPRODUCE\n• garlic\n\nPANTRY\n• pasta')
    storeShoppingList(list)
    expect(loadShoppingList()).toEqual(list)
  })
})
