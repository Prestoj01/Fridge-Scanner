import { describe, expect, it } from 'vitest'
import {
  EMPTY_JOURNAL,
  loadJournal,
  localDay,
  logCooked,
  noteFor,
  setNote,
  storeJournal,
  timesCooked,
} from './journal'
import { badges, currentStreak, longestStreak, newBadges } from './streaks'

const toast = { title: 'Avocado Toast', missingIngredients: [] }
const soup = { title: 'Lentil soup', missingIngredients: ['lentils'] }

function cookOn(days: readonly string[]) {
  return days.reduce(
    (journal, day, i) => logCooked(journal, i % 2 ? soup : toast, day),
    EMPTY_JOURNAL,
  )
}

describe('journal', () => {
  it('logs meals once per recipe per day and counts them', () => {
    let journal = logCooked(EMPTY_JOURNAL, toast, '2026-11-01')
    journal = logCooked(journal, toast, '2026-11-01')
    journal = logCooked(journal, { ...toast, title: 'avocado toast' }, '2026-11-02')
    expect(journal.cooked).toHaveLength(2)
    expect(journal.cooked[0]?.fromFridge).toBe(true)
    expect(timesCooked(journal, toast)).toBe(2)
  })

  it('keeps ratings and notes per recipe, and drops empty ones', () => {
    let journal = setNote(EMPTY_JOURNAL, toast, { rating: 4 })
    journal = setNote(journal, toast, { note: 'More lemon' })
    expect(noteFor(journal, toast)).toEqual({ rating: 4, note: 'More lemon' })
    journal = setNote(journal, toast, { rating: null, note: '' })
    expect(journal.notes).toEqual({})
  })

  it('survives storage and ignores broken entries', () => {
    const journal = setNote(logCooked(EMPTY_JOURNAL, toast, '2026-11-01'), soup, { rating: 9 })
    storeJournal(journal)
    expect(loadJournal().notes['lentil soup']?.rating).toBe(5)
    localStorage.setItem('fridge-scanner:journal', JSON.stringify({ cooked: [{ day: 'nope' }] }))
    expect(loadJournal()).toEqual(EMPTY_JOURNAL)
  })

  it('formats the local day', () => {
    expect(localDay(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('streaks', () => {
  it('counts consecutive days ending today or yesterday', () => {
    const journal = cookOn(['2026-11-01', '2026-11-03', '2026-11-04', '2026-11-05'])
    expect(currentStreak(journal, '2026-11-05')).toBe(3)
    expect(currentStreak(journal, '2026-11-06')).toBe(3)
    expect(currentStreak(journal, '2026-11-07')).toBe(0)
    expect(longestStreak(journal)).toBe(3)
  })

  it('crosses month and year ends', () => {
    expect(currentStreak(cookOn(['2026-12-31', '2027-01-01']), '2027-01-01')).toBe(2)
    expect(currentStreak(cookOn(['2026-02-28', '2026-03-01']), '2026-03-01')).toBe(2)
  })

  it('earns badges and reports the new ones', () => {
    const before = cookOn(['2026-11-01', '2026-11-02'])
    const after = logCooked(before, toast, '2026-11-03')
    const earned = badges(after)
      .filter((badge) => badge.earned)
      .map((badge) => badge.id)
    expect(earned).toEqual(['first', 'streak3'])
    expect(newBadges(before, after).map((badge) => badge.id)).toEqual(['streak3'])
  })
})
