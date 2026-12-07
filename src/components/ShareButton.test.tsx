import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import type { Recipe } from '../types'
import { ShareButton } from './ShareButton'

const recipe: Recipe = {
  id: 'toast',
  source: 'library',
  title: 'Avocado toast',
  summary: 'Quick and green.',
  timeMinutes: 10,
  servings: 1,
  ingredients: ['1 slice bread', '1/2 avocado'],
  usedIngredients: ['bread', 'avocado'],
  missingIngredients: [],
  steps: ['Toast the bread.', 'Mash the avocado on top.'],
  healthNote: '',
}

it('copies the link and announces it to screen readers', async () => {
  const user = userEvent.setup()
  render(<ShareButton recipe={recipe} />)

  expect(screen.getByRole('status')).toBeEmptyDOMElement()
  await user.click(screen.getByRole('button', { name: 'Share' }))

  expect(await screen.findByRole('button', { name: 'Link copied' })).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('Link copied')
  expect(await navigator.clipboard.readText()).toContain('#recipe=')
})

it('shows the link to copy by hand when the clipboard is blocked', async () => {
  const user = userEvent.setup()
  render(<ShareButton recipe={recipe} />)
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('blocked'))

  await user.click(screen.getByRole('button', { name: 'Share' }))

  const link = await screen.findByRole('textbox', { name: 'Copy this link to share the recipe' })
  expect((link as HTMLInputElement).value).toContain('#recipe=')
  expect(link).toHaveAttribute('readonly')
  expect(link).toHaveFocus()
})
