import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import type { Recipe } from '../types'

const recipe: Recipe = {
  id: 'r1',
  source: 'library',
  title: 'Tomato soup',
  summary: '',
  timeMinutes: 20,
  servings: 2,
  ingredients: ['4 tomatoes'],
  usedIngredients: [],
  missingIngredients: [],
  steps: ['Simmer.'],
  healthNote: '',
}

afterEach(() => {
  vi.doUnmock('../lib/shareImage')
  vi.resetModules()
})

it('says the image maker could not be downloaded when its code fails to load twice', async () => {
  vi.doMock('../lib/shareImage', () => {
    throw new Error('Failed to fetch dynamically imported module')
  })
  const { ShareImageButton } = await import('./ShareImageButton')
  const user = userEvent.setup()
  render(<ShareImageButton recipe={recipe} index={0} />)
  await user.click(screen.getByRole('button', { name: 'Save as image' }))
  expect(
    await screen.findByText(/image maker could not be downloaded/, undefined, { timeout: 3000 }),
  ).toHaveAttribute('role', 'status')
  expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled()
})

it('says the image could not be made when drawing fails', async () => {
  vi.doMock('../lib/shareImage', () => ({
    imageFileName: () => 'tomato-soup.png',
    renderRecipeImage: () => Promise.reject(new Error('canvas failed')),
  }))
  const { ShareImageButton } = await import('./ShareImageButton')
  const user = userEvent.setup()
  render(<ShareImageButton recipe={recipe} index={0} />)
  await user.click(screen.getByRole('button', { name: 'Save as image' }))
  expect(await screen.findByText('The image could not be made. Try again.')).toBeInTheDocument()
})
