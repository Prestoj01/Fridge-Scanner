import { ChevronLeft, Search } from 'lucide-react'
import { m } from 'motion/react'
import { useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icon'
import { JournalSummary } from '../components/JournalSummary'
import { RecipeCard } from '../components/RecipeCard'
import { RevealText } from '../components/RevealText'
import { useScreenFocus } from '../hooks/useScreenFocus'
import { useJournal } from '../lib/journalContext'
import { useSaved } from '../lib/savedContext'
import { recipeKey } from '../lib/savedRecipes'
import {
  filterSaved,
  isFiltering,
  NO_FILTER,
  type SavedFilter,
  type SavedSort,
} from '../lib/savedFilter'
import type { Goal } from '../types'

const TIME_OPTIONS: readonly { value: number | null; label: string }[] = [
  { value: null, label: 'Any time' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 45, label: '45 min' },
]

const GOAL_OPTIONS: readonly { value: Goal; label: string }[] = [
  { value: 'balanced', label: 'Any goal' },
  { value: 'high-protein', label: 'High protein' },
  { value: 'low-carb', label: 'Low carb' },
  { value: 'light', label: 'Light' },
]

const SORT_OPTIONS: readonly { value: SavedSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'quickest', label: 'Quickest' },
  { value: 'lightest', label: 'Fewest calories' },
  { value: 'rated', label: 'Top rated' },
]

interface SavedScreenProps {
  onClose: () => void
}

export default function SavedScreen({ onClose }: SavedScreenProps) {
  const headingRef = useScreenFocus<HTMLHeadingElement>()
  const { saved } = useSaved()
  const [filter, setFilter] = useState<SavedFilter>(NO_FILTER)
  const { noteFor } = useJournal()
  const shown = filterSaved(saved, filter, (recipe) => noteFor(recipe).rating)
  const update = (patch: Partial<SavedFilter>) => {
    setFilter((current) => ({ ...current, ...patch }))
  }
  return (
    <section className="screen" aria-labelledby="saved-heading">
      <button type="button" className="button button--ghost back-link" onClick={onClose}>
        <Icon icon={ChevronLeft} />
        Back to cooking
      </button>
      <header className="screen__header">
        <h2 id="saved-heading" ref={headingRef} tabIndex={-1}>
          <RevealText text="Your *saved* recipes" />
        </h2>
        {saved.length > 0 && (
          <p className="screen__intro">
            {saved.length} {saved.length === 1 ? 'recipe' : 'recipes'} kept on this device.
          </p>
        )}
      </header>
      <JournalSummary />
      {saved.length === 0 ? (
        <EmptyState
          food="egg"
          title="Nothing saved yet"
          description="Tap the heart on any recipe to keep it here for later."
        >
          <button type="button" className="button button--primary" onClick={onClose}>
            Find recipes
          </button>
        </EmptyState>
      ) : (
        <>
          <div className="saved-tools" role="search">
            <label className="saved-tools__search">
              <Icon icon={Search} size={20} />
              <input
                type="search"
                value={filter.query}
                placeholder="Search saved recipes"
                aria-label="Search saved recipes"
                onChange={(event) => {
                  update({ query: event.target.value })
                }}
              />
            </label>
            <div className="saved-tools__selects">
              <select
                aria-label="Time"
                value={filter.maxMinutes ?? ''}
                onChange={(event) => {
                  update({
                    maxMinutes: event.target.value === '' ? null : Number(event.target.value),
                  })
                }}
              >
                {TIME_OPTIONS.map((option) => (
                  <option key={option.label} value={option.value ?? ''}>
                    {option.label}
                  </option>
                ))}
              </select>
              <select
                aria-label="Goal"
                value={filter.goal}
                onChange={(event) => {
                  update({ goal: event.target.value as Goal })
                }}
              >
                {GOAL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <select
                aria-label="Sort by"
                value={filter.sort}
                onChange={(event) => {
                  update({ sort: event.target.value as SavedSort })
                }}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            {isFiltering(filter) && (
              <p className="saved-tools__count" role="status">
                Showing {shown.length} of {saved.length}
              </p>
            )}
          </div>
          {shown.length === 0 ? (
            <EmptyState
              food="lemon"
              title="No saved recipes match"
              description="Try another word or loosen a filter."
            >
              <button
                type="button"
                className="button"
                onClick={() => {
                  setFilter(NO_FILTER)
                }}
              >
                Clear filters
              </button>
            </EmptyState>
          ) : (
            <ul className="recipe-list">
              {shown.map((recipe, index) => (
                <m.li key={recipeKey(recipe)} layout>
                  <RecipeCard recipe={recipe} index={index} />
                </m.li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
