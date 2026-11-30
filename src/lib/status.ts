import type { StepId } from '../types'

/** How the status dot looks: green when done, red on a problem. */
export type Tone = 'neutral' | 'good' | 'problem'

export interface StatusState {
  tone: Tone
  /** One or more status lines. Several lines rotate while the state lasts. */
  lines: readonly [string, ...string[]]
}

export interface StatusInputs {
  step: StepId
  ingredientCount: number
  recipeCount: number
}

function plural(count: number, word: string): string {
  return `${String(count)} ${word}${count === 1 ? '' : 's'}`
}

/** What the status line says, and how its dot looks, for the current state. */
export function statusState(input: StatusInputs): StatusState {
  switch (input.step) {
    case 'upload':
      return { tone: 'neutral', lines: ['What’s in the fridge today?'] }
    case 'review': {
      if (input.ingredientCount === 0) {
        return { tone: 'neutral', lines: ['Start with a few favorites'] }
      }
      // The headline already gives the count, so point to the next move.
      return { tone: 'good', lines: ['Set your preferences, then find recipes'] }
    }
    case 'recipes': {
      if (input.recipeCount === 0) {
        return { tone: 'problem', lines: ['No match yet. Add a little more?'] }
      }
      return { tone: 'good', lines: [`Dinner’s sorted: ${plural(input.recipeCount, 'idea')}`] }
    }
  }
}
