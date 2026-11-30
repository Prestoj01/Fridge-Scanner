import { Soup, X } from 'lucide-react'
import { setLeftovers, useLeftovers } from '../hooks/useLeftovers'
import { daysLeft, freshLeftovers, type Leftover } from '../lib/leftovers'
import { Icon } from './Icon'

interface LeftoversPanelProps {
  /** Adds the leftover's ingredients to the list, to use up first. */
  onCook: (item: Leftover) => void
}

function keepsFor(item: Leftover): string {
  const left = daysLeft(item)
  if (left <= 0) return 'Eat today'
  return left === 1 ? 'Eat by tomorrow' : `Good for ${String(left)} more days`
}

/** Leftovers still good to eat, each with a way to cook something new from it. */
export function LeftoversPanel({ onCook }: LeftoversPanelProps) {
  const all = useLeftovers()
  const fresh = freshLeftovers(all)
  if (fresh.length === 0) return null

  return (
    <section className="leftovers" aria-labelledby="leftovers-heading">
      <h3 id="leftovers-heading" className="leftovers__title kicker">
        <Icon icon={Soup} size={16} />
        Leftovers in your fridge
      </h3>
      <ul className="leftovers__list">
        {fresh.map((item) => (
          <li key={item.id} className="leftovers__item">
            <span className="leftovers__name">
              {item.title}
              <span className={`leftovers__when${daysLeft(item) <= 0 ? ' is-urgent' : ''}`}>
                {keepsFor(item)}
              </span>
            </span>
            <button
              type="button"
              className="button leftovers__cook"
              onClick={() => {
                onCook(item)
              }}
            >
              Remake it
            </button>
            <button
              type="button"
              className="pantry__remove"
              aria-label={`Remove leftover ${item.title}`}
              onClick={() => {
                setLeftovers(all.filter((other) => other.id !== item.id))
              }}
            >
              <Icon icon={X} size={20} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
