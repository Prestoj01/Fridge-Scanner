import { CalendarPlus } from 'lucide-react'
import { useState } from 'react'
import { setPlan, usePlan } from '../hooks/usePlan'
import { dayLabel } from '../lib/dayLabel'
import { addToPlan, planDays } from '../lib/mealPlan'
import type { Recipe } from '../types'
import { Icon } from './Icon'

/** Puts a recipe on a day of this week's plan. */
export function AddToPlan({ recipe }: { recipe: Recipe }) {
  const plan = usePlan()
  const [planned, setPlanned] = useState<string | null>(null)
  const days = planDays()

  return (
    <label className="button button--ghost share-button add-to-plan">
      <Icon icon={CalendarPlus} size={16} />
      <span aria-live="polite">
        {planned === null ? 'Add to plan' : `Planned: ${dayLabel(planned)}`}
      </span>
      <select
        aria-label={`Add ${recipe.title} to plan`}
        value=""
        onChange={(event) => {
          const day = event.target.value
          if (day === '') return
          setPlan(addToPlan(plan, recipe, day))
          setPlanned(day)
        }}
      >
        <option value="">Choose a day</option>
        {days.map((day) => (
          <option key={day} value={day}>
            {dayLabel(day)}
          </option>
        ))}
      </select>
    </label>
  )
}
