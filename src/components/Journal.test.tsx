import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { loadJournal } from '../lib/journal'
import { AppProviders } from '../test/providers'
import type { Recipe } from '../types'
import { RecipeCard } from './RecipeCard'

const recipe: Recipe = {
  id: 'r1',
  source: 'library',
  title: 'Toast',
  summary: '',
  timeMinutes: 5,
  servings: 1,
  ingredients: ['2 slices bread'],
  usedIngredients: ['bread'],
  missingIngredients: [],
  steps: ['Toast the bread.'],
  healthNote: '',
}

it('logs a cooked meal, rates it, and keeps notes on the card', async () => {
  const user = userEvent.setup()
  render(
    <AppProviders>
      <RecipeCard recipe={recipe} index={0} defaultOpen />
    </AppProviders>,
  )

  await user.click(screen.getByRole('button', { name: /Start cooking/ }))
  const dialog = await screen.findByRole('dialog')
  await user.click(within(dialog).getByRole('button', { name: /Let’s cook/ }))
  await user.click(within(dialog).getByRole('button', { name: /Finish/ }))
  await user.click(within(dialog).getByRole('button', { name: 'I made it' }))
  expect(within(dialog).getByRole('status')).toHaveTextContent('Logged.')
  expect(within(dialog).getByText('First plate')).toBeInTheDocument()

  await user.click(within(dialog).getByRole('radio', { name: '4 stars' }))
  await user.click(within(dialog).getByRole('button', { name: 'Close cooking mode' }))

  expect(screen.getByText('4/5')).toBeInTheDocument()
  expect(screen.getByText('Cooked 1 time')).toBeInTheDocument()
  await user.type(screen.getByRole('textbox', { name: 'Notes for Toast' }), 'More butter')
  expect(loadJournal().notes.toast).toEqual({ rating: 4, note: 'More butter' })

  // Picking the same rating again clears it.
  await user.click(screen.getByRole('radio', { name: '4 stars' }))
  expect(screen.queryByText('4/5')).not.toBeInTheDocument()
})
