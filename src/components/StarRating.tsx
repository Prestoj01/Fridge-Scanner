import { Star } from 'lucide-react'

interface StarRatingProps {
  /** 1 to 5, or null when not rated. */
  value: number | null
  onChange: (value: number | null) => void
  label: string
}

/** Five stars as a radio group. Choosing the current rating again clears it. */
export function StarRating({ value, onChange, label }: StarRatingProps) {
  return (
    <fieldset className="stars">
      <legend className="visually-hidden">{label}</legend>
      {[1, 2, 3, 4, 5].map((stars) => (
        <label
          key={stars}
          className={`stars__star${value !== null && stars <= value ? ' is-on' : ''}`}
        >
          <input
            type="radio"
            name={label}
            value={stars}
            checked={value === stars}
            aria-label={`${String(stars)} ${stars === 1 ? 'star' : 'stars'}`}
            onChange={() => {
              onChange(stars)
            }}
            onClick={() => {
              if (value === stars) onChange(null)
            }}
          />
          <Star size={24} aria-hidden="true" strokeWidth={2} />
        </label>
      ))}
    </fieldset>
  )
}
