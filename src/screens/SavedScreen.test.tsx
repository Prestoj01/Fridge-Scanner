import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { AppProviders } from '../test/providers'
import type { Recipe } from '../types'
import SavedScreen from './SavedScreen'

function recipe(title: string, timeMinutes: number, protein: number): Recipe {
  return {
    id: title,
    source: 'library',
    title,
    summary: '',
    timeMinutes,
    servings: 2,
    ingredients: ['1 cup rice'],
    usedIngredients: [],
    missingIngredients: [],
    steps: ['Cook.'],
    healthNote: '',
    nutrition: { calories: 300, protein, carbs: 30, fat: 10 },
  }
}

it('searches and filters saved recipes', async () => {
  localStorage.setItem(
    'fridge-scanner:saved-recipes',
    JSON.stringify([recipe('Lentil soup', 40, 14), recipe('Chicken stir-fry', 25, 42)]),
  )
  const user = userEvent.setup()
  render(
    <AppProviders>
      <SavedScreen onClose={() => undefined} />
    </AppProviders>,
  )

  await user.type(screen.getByRole('searchbox', { name: 'Search saved recipes' }), 'soup')
  expect(screen.getByRole('heading', { name: 'Lentil soup' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Chicken stir-fry' })).not.toBeInTheDocument()
  expect(screen.getByText('Showing 1 of 2')).toHaveAttribute('role', 'status')

  await user.selectOptions(screen.getByRole('combobox', { name: 'Goal' }), 'high-protein')
  expect(await screen.findByText('No saved recipes match')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(screen.getByRole('heading', { name: 'Chicken stir-fry' })).toBeInTheDocument()
})

it('lists two recipes saved from share links, which share an id', async () => {
  // Every recipe opened from a share link has the id "shared".
  const shared = (title: string) => ({ ...recipe(title, 20, 10), id: 'shared' })
  localStorage.setItem(
    'fridge-scanner:saved-recipes',
    JSON.stringify([shared('Lentil soup'), shared('Chicken stir-fry')]),
  )
  const consoleError = vi.spyOn(console, 'error')
  const user = userEvent.setup()
  render(
    <AppProviders>
      <SavedScreen onClose={() => undefined} />
    </AppProviders>,
  )

  await user.click(screen.getByRole('button', { name: 'Remove Lentil soup from saved' }))
  expect(screen.queryByRole('heading', { name: 'Lentil soup' })).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Chicken stir-fry' })).toBeInTheDocument()
  expect(consoleError).not.toHaveBeenCalledWith(
    expect.stringContaining('same key'),
    expect.anything(),
  )
  consoleError.mockRestore()
})
