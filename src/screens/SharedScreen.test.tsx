import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import * as shareLink from '../lib/shareLink'
import { AppProviders } from '../test/providers'
import type { RecipeContent } from '../types'
import SharedScreen from './SharedScreen'

const recipe: RecipeContent = {
  title: 'Shared pancakes',
  summary: 'Fluffy.',
  timeMinutes: 20,
  servings: 2,
  ingredients: ['1 cup flour', '1 egg'],
  usedIngredients: [],
  missingIngredients: [],
  steps: ['Mix.', 'Fry.'],
  healthNote: '',
}

it('shows a recipe from a share link and decodes it once across re-renders', () => {
  const hash = shareLink.recipeHash(recipe)
  const decode = vi.spyOn(shareLink, 'recipeFromHash')
  const { rerender } = render(
    <AppProviders>
      <SharedScreen hash={hash} onClose={() => undefined} />
    </AppProviders>,
  )
  expect(screen.getByRole('heading', { name: 'Shared pancakes' })).toBeInTheDocument()
  rerender(
    <AppProviders>
      <SharedScreen hash={hash} onClose={() => undefined} />
    </AppProviders>,
  )
  expect(decode).toHaveBeenCalledTimes(1)
  decode.mockRestore()
})

it('explains a broken link', () => {
  render(
    <AppProviders>
      <SharedScreen hash="#recipe=broken!!" onClose={() => undefined} />
    </AppProviders>,
  )
  expect(screen.getByText('We couldn’t read that recipe')).toBeInTheDocument()
})
