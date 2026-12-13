import { describe, expect, it } from 'vitest'
import {
  addIngredients,
  MAX_INGREDIENT_NAME,
  MAX_INGREDIENTS,
  normalizeIngredientName,
} from './ingredients'

describe('normalizeIngredientName', () => {
  it('trims, collapses whitespace, and lowercases', () => {
    expect(normalizeIngredientName('  Cherry   Tomatoes ')).toBe('cherry tomatoes')
  })
})

describe('addIngredients', () => {
  it('adds normalized ingredients with their source', () => {
    const result = addIngredients([], [' Spinach ', 'Eggs'], 'detected')
    expect(result.map((item) => [item.name, item.source])).toEqual([
      ['spinach', 'detected'],
      ['eggs', 'detected'],
    ])
  })

  it('ignores blanks and duplicates', () => {
    const list = addIngredients([], ['eggs'], 'manual')
    expect(addIngredients(list, ['   ', 'EGGS', 'eggs'], 'manual')).toBe(list)
    expect(addIngredients(list, ['milk', 'Milk'], 'manual')).toHaveLength(2)
  })

  it('stops adding once the list is full', () => {
    const names = Array.from({ length: MAX_INGREDIENTS + 5 }, (_, i) => `item ${String(i)}`)
    const full = addIngredients([], names, 'manual')
    expect(full).toHaveLength(MAX_INGREDIENTS)
    expect(addIngredients(full, ['one more'], 'manual')).toBe(full)
  })

  it('cuts very long names to the length the saved list keeps', () => {
    const [item] = addIngredients([], ['a'.repeat(MAX_INGREDIENT_NAME + 20)], 'manual')
    expect(item?.name).toHaveLength(MAX_INGREDIENT_NAME)
  })
})
