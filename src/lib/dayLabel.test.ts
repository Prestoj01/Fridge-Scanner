import { expect, it } from 'vitest'
import { dayLabel } from './dayLabel'

it('names today, tomorrow, and later days by weekday and date', () => {
  expect(dayLabel('2026-12-31', '2026-12-31')).toBe('Today')
  expect(dayLabel('2027-01-01', '2026-12-31')).toBe('Tomorrow')
  expect(dayLabel('2027-01-02', '2026-12-31')).toMatch(/^\S+ 2$/)
})
