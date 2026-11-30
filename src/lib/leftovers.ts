import { localDay } from './journal'
import { readStored, writeStored } from './storage'
import { isRecord } from './validate'

/** Cooked leftovers keep 3 to 4 days in the fridge; after that they drop off. */
export const LEFTOVER_DAYS = 4
const MAX_LEFTOVERS = 12
const KEY = 'leftovers'

export interface Leftover {
  id: string
  title: string
  /** The main ingredients in it, so new recipes can reuse them. */
  ingredients: string[]
  /** Day it was cooked, YYYY-MM-DD. */
  day: string
}

function parseLeftovers(value: unknown): Leftover[] | null {
  if (!Array.isArray(value)) return null
  return value.flatMap((item): Leftover[] =>
    isRecord(item) &&
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.day) &&
    Array.isArray(item.ingredients)
      ? [
          {
            id: item.id,
            title: item.title.slice(0, 120),
            day: item.day,
            ingredients: item.ingredients
              .filter((name): name is string => typeof name === 'string')
              .slice(0, 6),
          },
        ]
      : [],
  )
}

export function loadLeftovers(): Leftover[] {
  return readStored(KEY, parseLeftovers) ?? []
}

export function storeLeftovers(list: readonly Leftover[]): void {
  writeStored(KEY, list)
}

function age(day: string, today: string): number {
  const utc = (value: string) => {
    const [y = 0, m = 1, d = 1] = value.split('-').map(Number)
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((utc(today) - utc(day)) / 86_400_000)
}

/** Leftovers still good to eat, newest first. */
export function freshLeftovers(list: readonly Leftover[], today = localDay()): Leftover[] {
  return list
    .filter((item) => age(item.day, today) < LEFTOVER_DAYS)
    .sort((a, b) => b.day.localeCompare(a.day))
}

/** How many days are left to eat it: 0 means today is the last day. */
export function daysLeft(item: Leftover, today = localDay()): number {
  return LEFTOVER_DAYS - 1 - age(item.day, today)
}

/** Adds leftovers from a recipe, replacing any from the same recipe that day. */
export function addLeftover(
  list: readonly Leftover[],
  recipe: { title: string; usedIngredients: readonly string[] },
  day = localDay(),
): Leftover[] {
  const entry: Leftover = {
    id: crypto.randomUUID(),
    title: recipe.title,
    ingredients: recipe.usedIngredients.slice(0, 6),
    day,
  }
  const others = freshLeftovers(list, day).filter(
    (item) => !(item.title === recipe.title && item.day === day),
  )
  return [entry, ...others].slice(0, MAX_LEFTOVERS)
}

/** Ingredient names to add when cooking with a leftover: the dish and what is in it. */
export function leftoverIngredients(item: Leftover): string[] {
  return [`leftover ${item.title.toLowerCase()}`, ...item.ingredients]
}
