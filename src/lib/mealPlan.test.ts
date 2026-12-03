import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Recipe } from '../types'
import {
  addToPlan,
  currentPlan,
  dayCalories,
  entriesOn,
  loadPlan,
  moveEntry,
  planDays,
  removeEntry,
  storePlan,
  weekShopping,
} from './mealPlan'

function recipe(title: string, missing: string[], calories?: number): Recipe {
  return {
    id: title,
    source: 'library',
    title,
    summary: '',
    timeMinutes: 20,
    servings: 2,
    ingredients: ['1 cup rice'],
    usedIngredients: [],
    missingIngredients: missing,
    steps: ['Cook.'],
    healthNote: '',
    ...(calories === undefined ? {} : { nutrition: { calories, protein: 10, carbs: 30, fat: 5 } }),
  }
}

describe('meal plan', () => {
  // addToPlan drops days before today, so pin "today" to the dates used below.
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 10, 30, 12))
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('lists today and the next six days', () => {
    expect(planDays(new Date(2026, 11, 29))).toEqual([
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
      '2027-01-04',
    ])
  })

  it('adds, moves, and removes meals, and drops past days', () => {
    let plan = addToPlan([], recipe('Soup', []), '2026-11-30')
    plan = addToPlan(plan, recipe('Tacos', []), '2026-11-30')
    expect(entriesOn(plan, '2026-11-30')).toHaveLength(2)
    const [soup] = plan
    if (!soup) throw new Error('missing')
    plan = moveEntry(plan, soup.id, '2026-12-01')
    expect(entriesOn(plan, '2026-12-01').map((entry) => entry.recipe.title)).toEqual(['Soup'])
    expect(currentPlan(plan, '2026-12-01').map((entry) => entry.recipe.title)).toEqual(['Soup'])
    expect(removeEntry(plan, soup.id)).toHaveLength(1)
  })

  it('totals calories only when every meal has an estimate', () => {
    const plan = addToPlan(addToPlan([], recipe('A', [], 300), 'd'), recipe('B', [], 450), 'd')
    expect(dayCalories(plan)).toBe(750)
    expect(dayCalories(addToPlan(plan, recipe('C', []), 'd'))).toBeNull()
    expect(dayCalories([])).toBeNull()
  })

  it('combines missing ingredients for the week, once each', () => {
    const plan = addToPlan(
      addToPlan([], recipe('A', ['Soy sauce', 'lime']), '2026-11-30'),
      recipe('B', ['soy sauce', 'tortillas']),
      '2026-12-01',
    )
    expect(weekShopping(plan)).toEqual(['soy sauce', 'lime', 'tortillas'])
  })

  it('survives storage', () => {
    const plan = addToPlan([], recipe('Soup', ['leeks'], 200), '2026-11-30')
    storePlan(plan)
    expect(loadPlan()).toEqual(plan)
  })
})
