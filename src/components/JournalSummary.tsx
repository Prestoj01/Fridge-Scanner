import { Award, Lock } from 'lucide-react'
import { useJournal } from '../lib/journalContext'
import { badges, currentStreak, longestStreak } from '../lib/streaks'
import { Icon } from './Icon'

/** Streak, totals, badges, and recent meals from the kitchen journal. */
export function JournalSummary() {
  const { journal } = useJournal()
  const streak = currentStreak(journal)
  const rated = Object.values(journal.notes).filter((note) => note.rating !== null).length
  const all = badges(journal)
  const earned = all.filter((badge) => badge.earned).length
  const recent = journal.cooked.slice(-5).reverse()

  return (
    <section className="journal" aria-labelledby="journal-heading">
      <h3 id="journal-heading" className="journal__title">
        Kitchen journal
      </h3>
      <dl className="journal__stats">
        <div>
          <dt>Day streak</dt>
          <dd className="tabular">{streak}</dd>
        </div>
        <div>
          <dt>Best streak</dt>
          <dd className="tabular">{longestStreak(journal)}</dd>
        </div>
        <div>
          <dt>Meals cooked</dt>
          <dd className="tabular">{journal.cooked.length}</dd>
        </div>
        <div>
          <dt>Rated</dt>
          <dd className="tabular">{rated}</dd>
        </div>
      </dl>

      {journal.cooked.length === 0 && (
        <p className="journal__hint">
          Finish a recipe in cooking mode and tap “I made it” to start your streak.
        </p>
      )}

      <h4 className="journal__subtitle kicker">
        Badges · {earned} of {all.length}
      </h4>
      <ul className="badges">
        {all.map((badge) => (
          <li key={badge.id} className={`badge${badge.earned ? ' badge--earned' : ''}`}>
            <Icon icon={badge.earned ? Award : Lock} size={20} />
            <span className="badge__title">{badge.title}</span>
            <span className="badge__description">
              {badge.description}
              <span className="visually-hidden">{badge.earned ? ' (earned)' : ' (locked)'}</span>
            </span>
          </li>
        ))}
      </ul>

      {recent.length > 0 && (
        <>
          <h4 className="journal__subtitle kicker">Recently cooked</h4>
          <ul className="journal__recent">
            {recent.map((entry) => (
              <li key={`${entry.key}-${entry.day}`}>
                <span>{entry.title}</span>
                <time dateTime={entry.day} className="tabular">
                  {new Date(`${entry.day}T12:00:00`).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </time>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
