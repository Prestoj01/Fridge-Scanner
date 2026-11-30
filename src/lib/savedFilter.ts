import type { Goal, Recipe } from '../types'
import { fitsGoal } from './goals'

export type SavedSort = 'newest' | 'quickest' | 'lightest'

export interface SavedFilter {
  query: string
  /** Longest total time, or null for any. */
  maxMinutes: number | null
  goal: Goal
  sort: SavedSort
}

export const NO_FILTER: SavedFilter = {
  query: '',
  maxMinutes: null,
  goal: 'balanced',
  sort: 'newest',
}

function matchesQuery(recipe: Recipe, words: readonly string[]): boolean {
  const text = [recipe.title, recipe.summary, ...recipe.ingredients].join(' ').toLowerCase()
  return words.every((word) => text.includes(word))
}

/** Saved recipes that match the search and filters, in the chosen order. */
export function filterSaved(recipes: readonly Recipe[], filter: SavedFilter): Recipe[] {
  const words = filter.query.toLowerCase().split(/\s+/).filter(Boolean)
  const kept = recipes.filter(
    (recipe) =>
      matchesQuery(recipe, words) &&
      (filter.maxMinutes === null || recipe.timeMinutes <= filter.maxMinutes) &&
      // Recipes without nutrition cannot be judged, so a goal leaves them out.
      (filter.goal === 'balanced' ||
        (recipe.nutrition !== undefined && fitsGoal(recipe.nutrition, filter.goal))),
  )
  // The saved list is newest first already.
  if (filter.sort === 'quickest') return kept.sort((a, b) => a.timeMinutes - b.timeMinutes)
  if (filter.sort === 'lightest') {
    return kept.sort(
      (a, b) =>
        (a.nutrition?.calories ?? Number.POSITIVE_INFINITY) -
        (b.nutrition?.calories ?? Number.POSITIVE_INFINITY),
    )
  }
  return kept
}

export function isFiltering(filter: SavedFilter): boolean {
  return filter.query.trim() !== '' || filter.maxMinutes !== null || filter.goal !== 'balanced'
}
