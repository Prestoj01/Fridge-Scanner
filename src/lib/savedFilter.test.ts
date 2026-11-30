import { describe, expect, it } from 'vitest'
import type { Recipe } from '../types'
import { filterSaved, isFiltering, NO_FILTER } from './savedFilter'

function recipe(title: string, timeMinutes: number, calories: number, protein = 10): Recipe {
  return {
    id: title,
    source: 'library',
    title,
    summary: '',
    timeMinutes,
    servings: 2,
    ingredients: [`1 cup ${title.toLowerCase()}`],
    usedIngredients: [],
    missingIngredients: [],
    steps: ['Cook.'],
    healthNote: '',
    nutrition: { calories, protein, carbs: 30, fat: 10 },
  }
}

const saved = [
  recipe('Lentil soup', 40, 230),
  recipe('Chicken stir-fry', 25, 330, 42),
  recipe('Avocado toast', 10, 640),
]

const titles = (list: Recipe[]) => list.map((item) => item.title)

describe('filterSaved', () => {
  it('keeps everything in saved order with no filter', () => {
    expect(titles(filterSaved(saved, NO_FILTER))).toEqual([
      'Lentil soup',
      'Chicken stir-fry',
      'Avocado toast',
    ])
    expect(isFiltering(NO_FILTER)).toBe(false)
  })

  it('searches titles and ingredients, every word', () => {
    expect(titles(filterSaved(saved, { ...NO_FILTER, query: 'SOUP' }))).toEqual(['Lentil soup'])
    expect(titles(filterSaved(saved, { ...NO_FILTER, query: 'cup chicken' }))).toEqual([
      'Chicken stir-fry',
    ])
    expect(filterSaved(saved, { ...NO_FILTER, query: 'pizza' })).toEqual([])
  })

  it('filters by time and goal', () => {
    expect(titles(filterSaved(saved, { ...NO_FILTER, maxMinutes: 30 }))).toEqual([
      'Chicken stir-fry',
      'Avocado toast',
    ])
    expect(titles(filterSaved(saved, { ...NO_FILTER, goal: 'high-protein' }))).toEqual([
      'Chicken stir-fry',
    ])
  })

  it('sorts by your rating, unrated last', () => {
    const ratings: Record<string, number> = { 'Avocado toast': 5, 'Lentil soup': 3 }
    const sorted = filterSaved(
      saved,
      { ...NO_FILTER, sort: 'rated' },
      (item) => ratings[item.title] ?? null,
    )
    expect(titles(sorted)).toEqual(['Avocado toast', 'Lentil soup', 'Chicken stir-fry'])
  })

  it('sorts by time or calories', () => {
    expect(titles(filterSaved(saved, { ...NO_FILTER, sort: 'quickest' }))[0]).toBe('Avocado toast')
    expect(titles(filterSaved(saved, { ...NO_FILTER, sort: 'lightest' }))[0]).toBe('Lentil soup')
  })
})
