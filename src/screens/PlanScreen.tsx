import { Check, ChefHat, ChevronLeft, Clock, Flame, ShoppingBasket, X } from 'lucide-react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { Suspense, useState, type DragEvent } from 'react'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icon'
import { RevealText } from '../components/RevealText'
import { setPlan, usePlan } from '../hooks/usePlan'
import { useScreenFocus } from '../hooks/useScreenFocus'
import { dayLabel } from '../lib/dayLabel'
import { CookingMode } from '../lib/lazyViews'
import {
  dayCalories,
  entriesOn,
  moveEntry,
  planDays,
  removeEntry,
  weekShopping,
  type PlanEntry,
} from '../lib/mealPlan'
import { isOnList, noRoomFor } from '../lib/shoppingList'
import { useShopping } from '../lib/shoppingContext'
import { ListFullLink } from '../components/AddToListButton'
import { LoadingLine } from '../components/LoadingLine'

interface PlanScreenProps {
  onClose: () => void
}

const DRAG_TYPE = 'application/x-fridge-plan'

export default function PlanScreen({ onClose }: PlanScreenProps) {
  const headingRef = useScreenFocus<HTMLHeadingElement>()
  const plan = usePlan()
  const { items, add } = useShopping()
  const calm = useReducedMotion() ?? false
  const days = planDays()
  const [cooking, setCooking] = useState<PlanEntry | null>(null)
  const [dropDay, setDropDay] = useState<string | null>(null)
  const shopping = weekShopping(plan)
  const allOnList = shopping.length > 0 && isOnList(items, shopping)

  const dropHandlers = (day: string) => ({
    onDragOver: (event: DragEvent) => {
      if (!event.dataTransfer.types.includes(DRAG_TYPE)) return
      event.preventDefault()
      setDropDay(day)
    },
    onDragLeave: () => {
      setDropDay((current) => (current === day ? null : current))
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault()
      setDropDay(null)
      const id = event.dataTransfer.getData(DRAG_TYPE)
      if (id !== '') setPlan(moveEntry(plan, id, day))
    },
  })

  return (
    <section className="screen" aria-labelledby="plan-heading">
      <button type="button" className="button button--ghost back-link" onClick={onClose}>
        <Icon icon={ChevronLeft} />
        Back to cooking
      </button>
      <header className="screen__header">
        <h2 id="plan-heading" ref={headingRef} tabIndex={-1}>
          <RevealText text="This *week’s* plan" />
        </h2>
        <p className="screen__intro">
          {plan.length === 0
            ? 'Add recipes to a day with “Add to plan” on any recipe.'
            : `${String(plan.length)} ${plan.length === 1 ? 'meal' : 'meals'} planned. Drag a meal to another day, or use its menu.`}
        </p>
      </header>

      {plan.length === 0 ? (
        <EmptyState
          food="carrot"
          title="Nothing planned yet"
          description="Find recipes, then pick a day for the ones you like."
        >
          <button type="button" className="button button--primary" onClick={onClose}>
            Find recipes
          </button>
        </EmptyState>
      ) : (
        <>
          {shopping.length > 0 && (
            <div className="plan__shopping">
              <p>
                <strong>{shopping.length}</strong> {shopping.length === 1 ? 'thing' : 'things'} to
                buy for the week: {shopping.join(', ')}.
              </p>
              {allOnList ? (
                <a href="#list" className="add-to-list add-to-list--done">
                  <Icon icon={Check} size={16} />
                  On your shopping list
                </a>
              ) : noRoomFor(items, shopping) ? (
                <ListFullLink />
              ) : (
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    add(shopping, 'this week’s plan')
                  }}
                >
                  <Icon icon={ShoppingBasket} size={16} />
                  Add all to shopping list
                </button>
              )}
            </div>
          )}

          <ol className="plan">
            {days.map((day) => {
              const meals = entriesOn(plan, day)
              const calories = dayCalories(meals)
              return (
                <li
                  key={day}
                  className={`plan__day${dropDay === day ? ' plan__day--over' : ''}`}
                  aria-label={dayLabel(day)}
                  {...dropHandlers(day)}
                >
                  <div className="plan__day-head">
                    <h3 className="plan__day-name">{dayLabel(day)}</h3>
                    {calories !== null && (
                      <span className="plan__kcal kicker tabular">
                        <Icon icon={Flame} size={16} />
                        {calories} kcal
                      </span>
                    )}
                  </div>
                  {meals.length === 0 ? (
                    <p className="plan__empty">Nothing yet</p>
                  ) : (
                    <ul className="plan__meals">
                      <AnimatePresence initial={false}>
                        {meals.map((entry) => (
                          <m.li
                            key={entry.id}
                            layout
                            initial={calm ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: 30, transition: { duration: 0.2 } }}
                          >
                            <div
                              className="plan__meal"
                              draggable
                              onDragStart={(event) => {
                                event.dataTransfer.setData(DRAG_TYPE, entry.id)
                                event.dataTransfer.effectAllowed = 'move'
                              }}
                            >
                              <div className="plan__meal-text">
                                <span className="plan__meal-title">{entry.recipe.title}</span>
                                <span className="plan__meal-meta">
                                  <Icon icon={Clock} size={16} />
                                  {entry.recipe.timeMinutes} min
                                </span>
                              </div>
                              <div className="plan__meal-actions">
                                <button
                                  type="button"
                                  className="plan__icon-button"
                                  aria-label={`Cook ${entry.recipe.title}`}
                                  onClick={() => {
                                    setCooking(entry)
                                  }}
                                >
                                  <Icon icon={ChefHat} size={20} />
                                </button>
                                <select
                                  className="plan__move"
                                  aria-label={`Move ${entry.recipe.title} to another day`}
                                  value={entry.day}
                                  onChange={(event) => {
                                    setPlan(moveEntry(plan, entry.id, event.target.value))
                                  }}
                                >
                                  {days.map((option) => (
                                    <option key={option} value={option}>
                                      {dayLabel(option)}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  className="plan__icon-button"
                                  aria-label={`Remove ${entry.recipe.title} from the plan`}
                                  onClick={() => {
                                    setPlan(removeEntry(plan, entry.id))
                                  }}
                                >
                                  <Icon icon={X} size={20} />
                                </button>
                              </div>
                            </div>
                          </m.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  )}
                </li>
              )
            })}
          </ol>
        </>
      )}

      {cooking && (
        <Suspense fallback={<LoadingLine label="Opening cooking mode…" />}>
          <CookingMode
            recipe={cooking.recipe}
            onClose={() => {
              setCooking(null)
            }}
          />
        </Suspense>
      )}
    </section>
  )
}
