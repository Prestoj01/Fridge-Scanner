import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import App from './App'
import { recipeFromHash, recipeHash } from './lib/shareLink'

it('leads with typing ingredients, with no photo upload', async () => {
  render(<App />)

  expect(
    await screen.findByRole('heading', { name: 'Turn what you have into a healthy meal' }),
  ).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Add photos' })).not.toBeInTheDocument()
})

it('finds built-in recipes from typed ingredients', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  expect(await screen.findByText('Your list is empty')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Find recipes' })).toBeDisabled()

  await user.type(screen.getByLabelText('Ingredient name'), 'Eggs, spinach, Tomato{Enter}')
  const list = screen.getByRole('list', { name: 'Your ingredients' })
  expect(within(list).getAllByRole('listitem')).toHaveLength(3)
  expect(screen.getByRole('heading', { name: '3 ingredients on your list' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Find recipes' }))
  expect(
    await screen.findByRole('heading', { name: 'Spinach and tomato omelette' }),
  ).toBeInTheDocument()
  expect(screen.getAllByText('You have everything').length).toBeGreaterThan(0)
})

it('says when a typed ingredient is already on the list', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  const input = await screen.findByLabelText('Ingredient name')
  await user.type(input, 'eggs, milk{Enter}')
  expect(screen.queryByText(/already on your list/)).not.toBeInTheDocument()

  await user.type(input, 'Eggs, rice{Enter}')
  expect(screen.getByText('eggs is already on your list.')).toBeInTheDocument()
  const list = screen.getByRole('list', { name: 'Your ingredients' })
  expect(within(list).getAllByRole('listitem')).toHaveLength(3)

  await user.type(input, 'm')
  expect(screen.queryByText(/already on your list/)).not.toBeInTheDocument()
})

it('says when the ingredient list is full', async () => {
  const user = userEvent.setup()
  const ingredients = Array.from({ length: 59 }, (_, i) => ({
    id: String(i),
    name: `item ${String(i)}`,
    source: 'manual',
  }))
  localStorage.setItem('fridge-scanner:pantry', JSON.stringify({ ingredients, preferences: {} }))
  render(<App />)

  await user.click(await screen.findByRole('button', { name: /Type your ingredients|Edit/ }))
  const input = await screen.findByLabelText('Ingredient name')
  expect(screen.queryByText(/Your list is full/)).not.toBeInTheDocument()

  await user.type(input, 'eggs, milk{Enter}')
  const list = screen.getByRole('list', { name: 'Your ingredients' })
  expect(within(list).getAllByRole('listitem')).toHaveLength(60)
  expect(within(list).queryByText('milk')).not.toBeInTheDocument()
  expect(
    screen.getByText('Your list is full at 60 ingredients. Remove some to add more.'),
  ).toBeInTheDocument()
  await user.type(input, 'rice')
  expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled()
})

it('shows an empty state when nothing matches, and can start over', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'ketchup{Enter}')
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))
  expect(await screen.findByText('No recipes match')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Add ingredients' }))
  const list = await screen.findByRole('list', { name: 'Your ingredients' })
  expect(within(list).getByText('ketchup')).toBeInTheDocument()
})

it('starts over from the recipes screen', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'eggs, bread, avocado{Enter}')
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))
  await user.click(await screen.findByRole('button', { name: 'Start over' }))
  expect(await screen.findByRole('button', { name: 'Type your ingredients' })).toBeInTheDocument()
})

it('removes an ingredient', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'eggs{Enter}')
  await user.click(screen.getByRole('button', { name: 'Remove eggs' }))
  expect(screen.getByText('Your list is empty')).toBeInTheDocument()
})

it('remembers ingredients between visits and offers to continue', async () => {
  const user = userEvent.setup()
  const { unmount } = render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'eggs, rice{Enter}')
  unmount()

  render(<App />)
  expect(await screen.findByText('From last time')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Continue with these' }))
  const list = await screen.findByRole('list', { name: 'Your ingredients' })
  expect(within(list).getByText('rice')).toBeInTheDocument()
})

it('clears the remembered list', async () => {
  localStorage.setItem(
    'fridge-scanner:pantry',
    JSON.stringify({ ingredients: [{ id: 'a', name: 'eggs', source: 'manual' }] }),
  )
  const user = userEvent.setup()
  render(<App />)
  await user.click(await screen.findByRole('button', { name: 'Clear' }))
  expect(screen.queryByText('From last time')).not.toBeInTheDocument()
  expect(localStorage.getItem('fridge-scanner:pantry')).toBeNull()
})

it('saves a recipe and shows it on the Saved page', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'eggs, spinach, tomato{Enter}')
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))

  const save = await screen.findByRole('button', { name: 'Save Spinach and tomato omelette' })
  await user.click(save)
  expect(
    screen.getByRole('button', { name: 'Remove Spinach and tomato omelette from saved' }),
  ).toHaveAttribute('aria-pressed', 'true')

  await user.click(screen.getByRole('link', { name: /Saved/ }))
  expect(await screen.findByRole('heading', { name: 'Your saved recipes' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Spinach and tomato omelette' })).toBeInTheDocument()

  await user.click(
    screen.getByRole('button', { name: 'Remove Spinach and tomato omelette from saved' }),
  )
  expect(await screen.findByText('Nothing saved yet')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Back to cooking' }))
  expect(
    await screen.findByRole('heading', { name: /healthy recipes for you/ }),
  ).toBeInTheDocument()
})

it('adds missing ingredients to a shopping list and checks them off', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'bread, avocado{Enter}')
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))

  await user.click(await screen.findByRole('button', { name: 'Add it to shopping list' }))
  await user.click(screen.getByRole('link', { name: 'On your shopping list' }))

  const list = await screen.findByRole('group', { name: 'Shopping list' })
  expect(within(list).getByRole('heading', { name: 'Dairy and eggs' })).toBeInTheDocument()
  expect(within(list).getByText('eggs')).toBeInTheDocument()
  await user.click(within(list).getByRole('checkbox'))
  expect(within(list).getByRole('checkbox')).toBeChecked()
  expect(screen.getByText('All done. Nice shopping.')).toBeInTheDocument()
  // Nothing is left to buy, so there is nothing to copy.
  expect(screen.queryByRole('button', { name: 'Copy list' })).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Clear checked' }))
  expect(await screen.findByText('Nothing to buy')).toBeInTheDocument()
})

it('says when the shopping list could not be copied, and when it was', async () => {
  window.history.replaceState(null, '', '#list')
  const user = userEvent.setup()
  render(<App />)

  await user.type(await screen.findByLabelText('Add to shopping list'), 'lemons{Enter}')
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')

  writeText.mockRejectedValueOnce(new Error('blocked'))
  await user.click(screen.getByRole('button', { name: 'Copy list' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Your browser blocked copying')

  await user.click(screen.getByRole('button', { name: 'Copy list' }))
  expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument()
  expect(screen.getByText('List copied')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining('lemons'))
})

it('says when the shopping list is full', async () => {
  const items = Array.from({ length: 100 }, (_, i) => ({
    id: String(i),
    name: `item ${String(i)}`,
    checked: false,
    forRecipe: null,
  }))
  localStorage.setItem('fridge-scanner:shopping-list', JSON.stringify(items))
  window.history.replaceState(null, '', '#list')
  const user = userEvent.setup()
  render(<App />)

  await user.type(await screen.findByLabelText('Add to shopping list'), 'lemons')
  expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled()
  expect(
    screen.getByText(
      'Your list is full at 100 items. Clear checked items or remove some to add more.',
    ),
  ).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Remove item 0' }))
  expect(screen.queryByText(/Your list is full/)).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Add' })).toBeEnabled()
})

it('copies the shopping list when sharing fails, but not when the sheet is closed', async () => {
  const share = vi.fn()
  Object.defineProperty(navigator, 'share', { value: share, configurable: true })
  try {
    window.history.replaceState(null, '', '#list')
    const user = userEvent.setup()
    render(<App />)

    await user.type(await screen.findByLabelText('Add to shopping list'), 'lemons{Enter}')
    const writeText = vi.spyOn(navigator.clipboard, 'writeText')

    share.mockRejectedValueOnce(new DOMException('closed', 'AbortError'))
    await user.click(screen.getByRole('button', { name: 'Share' }))
    expect(writeText).not.toHaveBeenCalled()

    share.mockRejectedValueOnce(new DOMException('not allowed', 'NotAllowedError'))
    await user.click(screen.getByRole('button', { name: 'Share' }))
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument()
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining('lemons'))
  } finally {
    Reflect.deleteProperty(navigator, 'share')
  }
})

it('swaps a recipe for something different and finds more ideas', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(
    await screen.findByLabelText('Ingredient name'),
    'eggs, spinach, tomato, bread, avocado, rice, pasta, garlic, chickpeas, cucumber, lemon{Enter}',
  )
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))

  const titles = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
  await screen.findByRole('heading', { name: /healthy recipes for you/ })
  const before = titles()
  const [firstSwap] = screen.getAllByRole('button', { name: 'Something different' })
  if (!firstSwap) throw new Error('expected a swap button')
  await user.click(firstSwap)
  await waitFor(() => {
    expect(titles()[0]).not.toBe(before[0])
  })
  expect(new Set(titles()).size).toBe(titles().length)

  await user.click(screen.getByRole('button', { name: 'More ideas' }))
  await waitFor(() => {
    expect(titles().length).toBeGreaterThan(before.length)
  })
})

it('walks through a recipe in cooking mode', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'eggs, spinach, tomato{Enter}')
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))

  const [start] = await screen.findAllByRole('button', { name: 'Start cooking' })
  if (!start) throw new Error('expected a Start cooking button')
  await user.click(start)

  const dialog = await screen.findByRole('dialog', { name: 'Spinach and tomato omelette' })
  expect(within(dialog).getByText('Before you start')).toBeInTheDocument()
  await user.click(within(dialog).getByRole('checkbox', { name: /eggs/ }))
  expect(within(dialog).getByRole('checkbox', { name: /eggs/ })).toBeChecked()

  await user.click(within(dialog).getByRole('button', { name: 'Let’s cook' }))
  expect(await within(dialog).findByText('Step 1 of 5')).toBeInTheDocument()
  await user.keyboard('{ArrowRight}')
  expect(await within(dialog).findByText('Step 2 of 5')).toBeInTheDocument()

  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('opens a recipe from a share link', async () => {
  window.location.hash = recipeHash({
    title: 'Shared lentil soup',
    summary: 'Warming.',
    timeMinutes: 40,
    servings: 4,
    ingredients: ['1 cup lentils'],
    usedIngredients: ['lentils'],
    missingIngredients: [],
    steps: ['Simmer for 25 minutes.'],
    healthNote: 'Fibre.',
  })
  render(<App />)
  expect(await screen.findByRole('heading', { name: 'A recipe for you' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Shared lentil soup' })).toBeInTheDocument()
})

it('explains a broken share link', async () => {
  window.location.hash = '#recipe=broken'
  render(<App />)
  expect(await screen.findByText('We couldn’t read that recipe')).toBeInTheDocument()
})

it('copies a share link when the device has no share sheet', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'eggs, spinach, tomato{Enter}')
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))

  const [share] = await screen.findAllByRole('button', { name: 'Share' })
  if (!share) throw new Error('expected a Share button')
  await user.click(share)
  expect(await screen.findByRole('button', { name: 'Link copied' })).toBeInTheDocument()
  const copied = await navigator.clipboard.readText()
  expect(copied).toContain('#recipe=')
  expect(recipeFromHash(copied.slice(copied.indexOf('#')))?.title).toBe(
    'Spinach and tomato omelette',
  )
})

it('never lists ticked kitchen staples as missing', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'chicken, broccoli{Enter}')
  await user.click(screen.getByText(/Always in your kitchen/))
  await user.click(screen.getByRole('checkbox', { name: 'Garlic' }))
  await user.click(screen.getByRole('checkbox', { name: 'Soy sauce' }))
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))

  const heading = await screen.findByRole('heading', { name: 'Chicken and broccoli stir-fry' })
  const card = heading.closest('article')
  if (!card) throw new Error('Recipe card not found')
  expect(within(card).getByText('You have everything')).toBeInTheDocument()
})

it('puts recipes that use up marked ingredients first and says so', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(
    await screen.findByLabelText('Ingredient name'),
    'eggs, spinach, tomato, oats, banana, milk{Enter}',
  )
  const toggle = screen.getByRole('button', { name: 'Use soon: banana' })
  await user.click(toggle)
  expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))

  const [first] = await screen.findAllByRole('article')
  if (!first) throw new Error('No recipes')
  expect(within(first).getByText('Uses up banana')).toBeInTheDocument()
})

it('saves leftovers after cooking and builds new recipes around them', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'eggs, spinach, tomato{Enter}')
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))
  const heading = await screen.findByRole('heading', { name: 'Spinach and tomato omelette' })
  const card = heading.closest('article')
  if (!card) throw new Error('Recipe card not found')
  await user.click(within(card).getByRole('button', { name: /Start cooking/ }))

  const dialog = await screen.findByRole('dialog')
  // Skip to the finish page.
  for (;;) {
    const finish = within(dialog).queryByRole('button', { name: /Finish/ })
    if (finish) {
      await user.click(finish)
      break
    }
    await user.click(within(dialog).getByRole('button', { name: /Let’s cook|Next step/ }))
  }
  await user.click(within(dialog).getByRole('button', { name: 'Save leftovers' }))
  expect(within(dialog).getByText(/Leftovers saved/)).toBeInTheDocument()
  await user.click(within(dialog).getByRole('button', { name: 'Close cooking mode' }))

  await user.click(screen.getByRole('button', { name: /Ingredients/ }))
  const panel = await screen.findByRole('region', { name: 'Leftovers in your fridge' })
  expect(within(panel).getByText('Good for 3 more days')).toBeInTheDocument()
  await user.click(within(panel).getByRole('button', { name: 'Remake it' }))

  expect(
    screen.getByRole('button', { name: 'Use soon: leftover spinach and tomato omelette' }),
  ).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'Use soon: spinach' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

it('plans recipes for the week and shops for all of them at once', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Type your ingredients' }))
  await user.type(await screen.findByLabelText('Ingredient name'), 'chicken, broccoli{Enter}')
  await user.click(screen.getByRole('button', { name: 'Find recipes' }))
  await screen.findByRole('heading', { name: 'Chicken and broccoli stir-fry' })

  await user.selectOptions(
    screen.getByRole('combobox', { name: 'Add Chicken and broccoli stir-fry to plan' }),
    'Tomorrow',
  )
  expect(screen.getByText('Planned: Tomorrow')).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: /Plan/ }))
  const tomorrow = await screen.findByRole('listitem', { name: 'Tomorrow' })
  expect(within(tomorrow).getByText('Chicken and broccoli stir-fry')).toBeInTheDocument()

  await user.selectOptions(
    within(tomorrow).getByRole('combobox', { name: /Move Chicken and broccoli stir-fry/ }),
    'Today',
  )
  const today = screen.getByRole('listitem', { name: 'Today' })
  expect(within(today).getByText('Chicken and broccoli stir-fry')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Add all to shopping list' }))
  expect(screen.getByRole('link', { name: 'On your shopping list' })).toBeInTheDocument()
})
