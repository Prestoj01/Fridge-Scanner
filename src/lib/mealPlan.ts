import type { Recipe } from '../types'
import { localDay } from './journal'
import { normalizeIngredientName } from './ingredients'
import { readStored, writeStored } from './storage'
import { isRecord, parseRecipe } from './validate'

/** A week of meals: recipes placed on days, from today forward. */

export const PLAN_DAYS = 7
const MAX_ENTRIES = 42
const KEY = 'meal-plan'

export interface PlanEntry {
  id: string
  /** YYYY-MM-DD */
  day: string
  recipe: Recipe
}

/** Today and the next six days, as YYYY-MM-DD. */
export function planDays(today = new Date()): string[] {
  return Array.from({ length: PLAN_DAYS }, (_, offset) => {
    const date = new Date(today)
    date.setDate(today.getDate() + offset)
    return localDay(date)
  })
}

function parsePlan(value: unknown): PlanEntry[] | null {
  if (!Array.isArray(value)) return null
  return value
    .flatMap((item): PlanEntry[] => {
      if (!isRecord(item) || typeof item.id !== 'string' || typeof item.day !== 'string') return []
      if (!/^\d{4}-\d{2}-\d{2}$/.test(item.day)) return []
      const content = parseRecipe(item.recipe)
      const recipe = isRecord(item.recipe) ? item.recipe : null
      if (!content || !recipe || typeof recipe.id !== 'string') return []
      return [
        {
          id: item.id,
          day: item.day,
          recipe: { ...content, id: recipe.id, source: recipe.source === 'ai' ? 'ai' : 'library' },
        },
      ]
    })
    .slice(0, MAX_ENTRIES)
}

export function loadPlan(): PlanEntry[] {
  return readStored(KEY, parsePlan) ?? []
}

export function storePlan(plan: readonly PlanEntry[]): void {
  writeStored(KEY, plan)
}

/** Drops days that have passed. */
export function currentPlan(plan: readonly PlanEntry[], today = localDay()): PlanEntry[] {
  return plan.filter((entry) => entry.day >= today)
}

export function addToPlan(plan: readonly PlanEntry[], recipe: Recipe, day: string): PlanEntry[] {
  const entry: PlanEntry = { id: crypto.randomUUID(), day, recipe }
  return [...currentPlan(plan), entry].slice(-MAX_ENTRIES)
}

export function moveEntry(plan: readonly PlanEntry[], id: string, day: string): PlanEntry[] {
  return plan.map((entry) => (entry.id === id ? { ...entry, day } : entry))
}

export function removeEntry(plan: readonly PlanEntry[], id: string): PlanEntry[] {
  return plan.filter((entry) => entry.id !== id)
}

export function entriesOn(plan: readonly PlanEntry[], day: string): PlanEntry[] {
  return plan.filter((entry) => entry.day === day)
}

/** Calories for one serving of each meal on a day, when every meal has an estimate. */
export function dayCalories(entries: readonly PlanEntry[]): number | null {
  if (entries.length === 0) return null
  let total = 0
  for (const entry of entries) {
    if (!entry.recipe.nutrition) return null
    total += entry.recipe.nutrition.calories
  }
  return total
}

/** Everything the week's meals still need, once each. */
export function weekShopping(plan: readonly PlanEntry[]): string[] {
  const seen = new Set<string>()
  const names: string[] = []
  for (const entry of plan) {
    for (const raw of entry.recipe.missingIngredients) {
      const name = normalizeIngredientName(raw)
      if (name === '' || seen.has(name)) continue
      seen.add(name)
      names.push(name)
    }
  }
  return names
}
