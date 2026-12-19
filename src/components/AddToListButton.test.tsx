import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { addToList, MAX_SHOPPING_ITEMS, storeShoppingList } from '../lib/shoppingList'
import { AppProviders } from '../test/providers'
import { AddToListButton } from './AddToListButton'

it('adds the missing items, then links to the list', async () => {
  render(
    <AppProviders>
      <AddToListButton names={['basil', 'lemon']} recipeTitle="Pasta" />
    </AppProviders>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Add all 2 to shopping list' }))
  expect(screen.getByRole('link', { name: 'On your shopping list' })).toHaveAttribute(
    'href',
    '#list',
  )
})

it('says the list is full instead of offering a button that does nothing', () => {
  const names = Array.from({ length: MAX_SHOPPING_ITEMS }, (_, i) => `item ${String(i)}`)
  storeShoppingList(addToList([], names, null))
  render(
    <AppProviders>
      <AddToListButton names={['basil']} recipeTitle="Pasta" />
    </AppProviders>,
  )
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Shopping list is full/ })).toHaveAttribute(
    'href',
    '#list',
  )
})
