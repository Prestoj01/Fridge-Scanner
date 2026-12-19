import { act, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { LoadingLine } from './LoadingLine'

afterEach(() => {
  vi.useRealTimers()
})

it('shows nothing at first, then the label once loading is slow', () => {
  vi.useFakeTimers()
  render(<LoadingLine label="Loading the page…" delayMs={400} />)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()

  act(() => {
    vi.advanceTimersByTime(400)
  })
  expect(screen.getByRole('status')).toHaveTextContent('Loading the page…')
})

it('never appears when the content arrives before the delay', () => {
  vi.useFakeTimers()
  const { unmount } = render(<LoadingLine label="Loading the page…" delayMs={400} />)
  unmount()
  act(() => {
    vi.advanceTimersByTime(1000)
  })
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})
