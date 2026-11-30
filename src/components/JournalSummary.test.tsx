import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { localDay } from '../lib/journal'
import { AppProviders } from '../test/providers'
import { Header } from './Header'
import { JournalSummary } from './JournalSummary'

function daysAgo(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return localDay(date)
}

it('shows the streak, totals, badges, and recent meals', () => {
  localStorage.setItem(
    'fridge-scanner:journal',
    JSON.stringify({
      cooked: [2, 1, 0].map((ago, i) => ({
        key: `meal ${String(i)}`,
        title: `Meal ${String(i)}`,
        day: daysAgo(ago),
        fromFridge: true,
      })),
      notes: { 'meal 0': { rating: 5, note: '' } },
    }),
  )
  render(
    <AppProviders>
      <Header />
      <JournalSummary />
    </AppProviders>,
  )

  expect(screen.getByText(/No\. 04 · 3-day streak/)).toBeInTheDocument()
  const stats = screen.getByText('Day streak').closest('div')
  expect(stats).toHaveTextContent('3')
  expect(screen.getByText('Badges · 3 of 8')).toBeInTheDocument()
  const earned = screen.getByText('On a roll').closest('li')
  expect(earned).toHaveClass('badge--earned')
  expect(
    within(screen.getByText('Week strong').closest('li') as HTMLElement).getByText(/locked/),
  ).toBeInTheDocument()
  expect(screen.getByText('Meal 2')).toBeInTheDocument()
})
