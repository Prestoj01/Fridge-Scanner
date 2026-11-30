import { recipeKey } from './savedRecipes'
import { readStored, writeStored } from './storage'
import { isRecord } from './validate'

/**
 * The kitchen journal: what you cooked and when, plus your rating and notes
 * for each recipe. It feeds ratings, streaks, and badges, and stays in the
 * browser like everything else.
 */

export interface CookedEntry {
  /** recipeKey of the recipe. */
  key: string
  title: string
  /** Local calendar day, YYYY-MM-DD. */
  day: string
  /** True when nothing had to be bought for it. */
  fromFridge: boolean
}

export interface RecipeNote {
  /** 1 to 5 stars, or null when not rated. */
  rating: number | null
  note: string
}

export interface Journal {
  cooked: CookedEntry[]
  notes: Record<string, RecipeNote>
}

export const EMPTY_JOURNAL: Journal = { cooked: [], notes: {} }

const KEY = 'journal'
const MAX_COOKED = 500
const MAX_NOTE = 500

/** Today's date in the user's time zone, as YYYY-MM-DD. */
export function localDay(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${String(date.getFullYear())}-${month}-${day}`
}

function parseJournal(value: unknown): Journal | null {
  if (!isRecord(value)) return null
  const cooked = Array.isArray(value.cooked)
    ? value.cooked.flatMap((item): CookedEntry[] =>
        isRecord(item) &&
        typeof item.key === 'string' &&
        typeof item.title === 'string' &&
        typeof item.day === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(item.day)
          ? [
              {
                key: item.key,
                title: item.title.slice(0, 120),
                day: item.day,
                fromFridge: item.fromFridge === true,
              },
            ]
          : [],
      )
    : []
  const notes: Record<string, RecipeNote> = {}
  if (isRecord(value.notes)) {
    for (const [key, raw] of Object.entries(value.notes)) {
      if (!isRecord(raw)) continue
      const rating =
        typeof raw.rating === 'number' && Number.isInteger(raw.rating)
          ? Math.min(Math.max(raw.rating, 1), 5)
          : null
      const note = typeof raw.note === 'string' ? raw.note.slice(0, MAX_NOTE) : ''
      if (rating !== null || note !== '') notes[key] = { rating, note }
    }
  }
  return { cooked: cooked.slice(-MAX_COOKED), notes }
}

export function loadJournal(): Journal {
  return readStored(KEY, parseJournal) ?? EMPTY_JOURNAL
}

export function storeJournal(journal: Journal): void {
  writeStored(KEY, journal)
}

/** Logs a cooked meal. Cooking the same recipe twice in a day counts once. */
export function logCooked(
  journal: Journal,
  recipe: { title: string; missingIngredients: readonly string[] },
  day = localDay(),
): Journal {
  const key = recipeKey(recipe)
  if (journal.cooked.some((entry) => entry.key === key && entry.day === day)) return journal
  const entry: CookedEntry = {
    key,
    title: recipe.title,
    day,
    fromFridge: recipe.missingIngredients.length === 0,
  }
  return { ...journal, cooked: [...journal.cooked, entry].slice(-MAX_COOKED) }
}

export function noteFor(journal: Journal, recipe: { title: string }): RecipeNote {
  return journal.notes[recipeKey(recipe)] ?? { rating: null, note: '' }
}

/** Sets a rating and/or note. An empty note with no rating removes the entry. */
export function setNote(
  journal: Journal,
  recipe: { title: string },
  patch: Partial<RecipeNote>,
): Journal {
  const key = recipeKey(recipe)
  const next = { ...noteFor(journal, recipe), ...patch }
  next.note = next.note.slice(0, MAX_NOTE)
  const others = Object.entries(journal.notes).filter(([existing]) => existing !== key)
  const empty = next.rating === null && next.note.trim() === ''
  return { ...journal, notes: Object.fromEntries(empty ? others : [...others, [key, next]]) }
}

export function timesCooked(journal: Journal, recipe: { title: string }): number {
  const key = recipeKey(recipe)
  return journal.cooked.filter((entry) => entry.key === key).length
}
