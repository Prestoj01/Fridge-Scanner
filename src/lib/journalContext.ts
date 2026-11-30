import { createContext, useContext } from 'react'
import type { Journal, RecipeNote } from './journal'
import type { Badge } from './streaks'

interface Cookable {
  title: string
  missingIngredients: readonly string[]
}

export interface JournalApi {
  journal: Journal
  /** Logs a cooked meal and returns any badges it just earned. */
  cook: (recipe: Cookable) => Badge[]
  noteFor: (recipe: { title: string }) => RecipeNote
  setNote: (recipe: { title: string }, patch: Partial<RecipeNote>) => void
}

export const JournalContext = createContext<JournalApi | null>(null)

export function useJournal(): JournalApi {
  const api = useContext(JournalContext)
  if (!api) throw new Error('useJournal must be used inside <JournalProvider>')
  return api
}
