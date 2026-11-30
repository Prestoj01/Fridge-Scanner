import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  loadJournal,
  logCooked,
  noteFor,
  setNote,
  storeJournal,
  type Journal,
} from '../lib/journal'
import { JournalContext, type JournalApi } from '../lib/journalContext'
import { newBadges } from '../lib/streaks'

/** Holds the kitchen journal (cooked meals, ratings, notes) in browser storage. */
export function JournalProvider({ children }: { children: ReactNode }) {
  const [journal, setJournal] = useState<Journal>(loadJournal)
  // The latest journal, so cook() can report badges without waiting for a render.
  const latest = useRef(journal)

  useEffect(() => {
    latest.current = journal
    storeJournal(journal)
  }, [journal])

  const api: JournalApi = {
    journal,
    cook: (recipe) => {
      const before = latest.current
      const after = logCooked(before, recipe)
      latest.current = after
      setJournal(after)
      return newBadges(before, after)
    },
    noteFor: (recipe) => noteFor(journal, recipe),
    setNote: (recipe, patch) => {
      setJournal((current) => setNote(current, recipe, patch))
    },
  }
  return <JournalContext.Provider value={api}>{children}</JournalContext.Provider>
}
