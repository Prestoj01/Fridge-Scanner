import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { ChunkLoadError } from '../lib/chunkLoad'
import { ErrorBoundary } from './ErrorBoundary'

function Boom(): never {
  throw new Error('boom')
}

it('renders a fallback when a child throws', () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)

  render(
    <ErrorBoundary>
      <Boom />
    </ErrorBoundary>,
  )

  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
  consoleError.mockRestore()
})

it('reloads the page when a screen failed to download', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  const reload = vi.fn()
  const original = window.location
  Object.defineProperty(window, 'location', { configurable: true, value: { reload } })

  function Missing(): never {
    throw new ChunkLoadError('Part of the app could not be downloaded.')
  }
  render(
    <ErrorBoundary>
      <Missing />
    </ErrorBoundary>,
  )

  expect(screen.getByRole('alert')).toHaveTextContent('could not be downloaded')
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(reload).toHaveBeenCalledTimes(1)

  Object.defineProperty(window, 'location', { configurable: true, value: original })
  consoleError.mockRestore()
})

it('renders the children again on Try again for other errors', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  let fail = true
  function Flaky() {
    if (fail) throw new Error('boom')
    return <p>Recovered</p>
  }
  render(
    <ErrorBoundary>
      <Flaky />
    </ErrorBoundary>,
  )

  fail = false
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(screen.getByText('Recovered')).toBeInTheDocument()
  consoleError.mockRestore()
})
