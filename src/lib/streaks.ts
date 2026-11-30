import type { Journal } from './journal'
import { localDay } from './journal'

/** Days between two YYYY-MM-DD dates, ignoring time zones and daylight saving. */
function daysBetween(from: string, to: string): number {
  const toUtc = (day: string) => {
    const [year = 0, month = 1, date = 1] = day.split('-').map(Number)
    return Date.UTC(year, month - 1, date)
  }
  return Math.round((toUtc(to) - toUtc(from)) / 86_400_000)
}

/** Distinct cooking days, oldest first. */
function cookingDays(journal: Journal): string[] {
  return [...new Set(journal.cooked.map((entry) => entry.day))].sort()
}

/**
 * Consecutive days with at least one cooked meal, ending today. A streak
 * stays alive through today until midnight if you cooked yesterday.
 */
export function currentStreak(journal: Journal, today = localDay()): number {
  const days = cookingDays(journal)
  const last = days.at(-1)
  if (last === undefined || daysBetween(last, today) > 1) return 0
  let streak = 1
  for (let i = days.length - 1; i > 0; i--) {
    const later = days[i]
    const earlier = days[i - 1]
    if (later === undefined || earlier === undefined || daysBetween(earlier, later) !== 1) break
    streak += 1
  }
  return streak
}

export function longestStreak(journal: Journal): number {
  const days = cookingDays(journal)
  let best = 0
  let run = 0
  days.forEach((day, i) => {
    const previous = days[i - 1]
    run = previous !== undefined && daysBetween(previous, day) === 1 ? run + 1 : 1
    best = Math.max(best, run)
  })
  return best
}

export interface Badge {
  id: string
  title: string
  description: string
  earned: boolean
}

/** Every badge, earned or not, in the order they are usually earned. */
export function badges(journal: Journal): Badge[] {
  const meals = journal.cooked.length
  const recipes = new Set(journal.cooked.map((entry) => entry.key)).size
  const fromFridge = journal.cooked.filter((entry) => entry.fromFridge).length
  const rated = Object.values(journal.notes).filter((note) => note.rating !== null).length
  const longest = longestStreak(journal)
  return [
    { id: 'first', title: 'First plate', description: 'Cook your first meal', earned: meals >= 1 },
    {
      id: 'fridge',
      title: 'Fridge hero',
      description: 'Cook 3 meals with nothing to buy',
      earned: fromFridge >= 3,
    },
    {
      id: 'streak3',
      title: 'On a roll',
      description: 'Cook 3 days in a row',
      earned: longest >= 3,
    },
    { id: 'critic', title: 'Critic', description: 'Rate 5 recipes', earned: rated >= 5 },
    {
      id: 'explorer',
      title: 'Explorer',
      description: 'Cook 5 different recipes',
      earned: recipes >= 5,
    },
    { id: 'ten', title: 'Regular', description: 'Cook 10 meals', earned: meals >= 10 },
    {
      id: 'streak7',
      title: 'Week strong',
      description: 'Cook 7 days in a row',
      earned: longest >= 7,
    },
    { id: 'thirty', title: 'Home chef', description: 'Cook 30 meals', earned: meals >= 30 },
  ]
}

/** Badges earned by going from one journal to the next, to celebrate. */
export function newBadges(before: Journal, after: Journal): Badge[] {
  const had = new Set(
    badges(before)
      .filter((badge) => badge.earned)
      .map((badge) => badge.id),
  )
  return badges(after).filter((badge) => badge.earned && !had.has(badge.id))
}
