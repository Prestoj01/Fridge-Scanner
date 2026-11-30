import { describe, expect, it } from 'vitest'
import {
  addLeftover,
  daysLeft,
  freshLeftovers,
  leftoverIngredients,
  loadLeftovers,
  storeLeftovers,
} from './leftovers'

const stirFry = { title: 'Chicken stir-fry', usedIngredients: ['chicken', 'broccoli'] }

describe('leftovers', () => {
  it('keeps leftovers for four days, newest first', () => {
    let list = addLeftover([], stirFry, '2026-11-01')
    list = addLeftover(list, { title: 'Lentil soup', usedIngredients: ['lentils'] }, '2026-11-03')
    expect(freshLeftovers(list, '2026-11-04').map((item) => item.title)).toEqual([
      'Lentil soup',
      'Chicken stir-fry',
    ])
    expect(freshLeftovers(list, '2026-11-05').map((item) => item.title)).toEqual(['Lentil soup'])
    const [soup] = list
    if (!soup) throw new Error('missing')
    expect(daysLeft(soup, '2026-11-03')).toBe(3)
    expect(daysLeft(soup, '2026-11-06')).toBe(0)
  })

  it('replaces leftovers from the same recipe on the same day', () => {
    const list = addLeftover(addLeftover([], stirFry, '2026-11-01'), stirFry, '2026-11-01')
    expect(list).toHaveLength(1)
  })

  it('turns a leftover into ingredients to cook with', () => {
    const [item] = addLeftover([], stirFry, '2026-11-01')
    if (!item) throw new Error('missing')
    expect(leftoverIngredients(item)).toEqual(['leftover chicken stir-fry', 'chicken', 'broccoli'])
  })

  it('survives storage', () => {
    const list = addLeftover([], stirFry, '2026-11-01')
    storeLeftovers(list)
    expect(loadLeftovers()).toEqual(list)
  })
})
