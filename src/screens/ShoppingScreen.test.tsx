import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { AppProviders } from '../test/providers'
import ShoppingScreen from './ShoppingScreen'

function renderList() {
  render(
    <AppProviders>
      <ShoppingScreen onClose={() => undefined} />
    </AppProviders>,
  )
  return screen.getByRole('textbox', { name: 'Add to shopping list' })
}

it('says which typed items were already on the list', async () => {
  const input = renderList()
  await userEvent.type(input, 'milk, lemons{Enter}')
  expect(screen.queryByText(/Already on your list/)).not.toBeInTheDocument()

  await userEvent.type(input, 'Milk, rice{Enter}')
  expect(screen.getByText('Already on your list: milk.')).toBeInTheDocument()
  expect(screen.getByText('rice')).toBeInTheDocument()

  // The message goes away once the user types again.
  await userEvent.type(input, 'e')
  expect(screen.queryByText(/Already on your list/)).not.toBeInTheDocument()
})
