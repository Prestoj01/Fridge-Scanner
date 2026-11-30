import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { SavedProvider } from '../components/SavedProvider'
import { ShoppingProvider } from '../components/ShoppingProvider'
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
    <SavedProvider>
      <ShoppingProvider>
        <SavedScreen onClose={() => undefined} />
      </ShoppingProvider>
    </SavedProvider>,
  )

  await user.type(screen.getByRole('searchbox', { name: 'Search saved recipes' }), 'soup')
  expect(screen.getByRole('heading', { name: 'Lentil soup' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Chicken stir-fry' })).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('Showing 1 of 2')

  await user.selectOptions(screen.getByRole('combobox', { name: 'Goal' }), 'high-protein')
  expect(await screen.findByText('No saved recipes match')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(screen.getByRole('heading', { name: 'Chicken stir-fry' })).toBeInTheDocument()
})
