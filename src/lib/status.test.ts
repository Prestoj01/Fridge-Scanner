import { describe, expect, it } from 'vitest'
import { statusState, type StatusInputs } from './status'

const base: StatusInputs = { step: 'upload', ingredientCount: 0, recipeCount: 0 }

describe('statusState', () => {
  it('asks what is in the fridge on the first step', () => {
    expect(statusState(base)).toEqual({ tone: 'neutral', lines: ['What’s in the fridge today?'] })
  })

  it('points to the next move on the review step', () => {
    const review = { ...base, step: 'review' as const }
    expect(statusState(review).tone).toBe('neutral')
    expect(statusState({ ...review, ingredientCount: 3 })).toEqual({
      tone: 'good',
      lines: ['Set your preferences, then find recipes'],
    })
  })

  it('counts recipes, or flags no match', () => {
    const recipes = { ...base, step: 'recipes' as const }
    expect(statusState({ ...recipes, recipeCount: 5 })).toEqual({
      tone: 'good',
      lines: ['Dinner’s sorted: 5 ideas'],
    })
    expect(statusState(recipes).tone).toBe('problem')
  })
})
