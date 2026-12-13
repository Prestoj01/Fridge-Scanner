import { act, renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'
import { useScanFlow } from './useScanFlow'

it('marks leftover ingredients to use soon, whatever their spacing or case', () => {
  const { result } = renderHook(() => useScanFlow())

  act(() => {
    result.current.cookWithLeftover(['Leftover  Chicken Curry', ' Brown  Rice '])
  })

  expect(result.current.step).toBe('review')
  expect(result.current.ingredients.map((item) => [item.name, item.useSoon])).toEqual([
    ['leftover chicken curry', true],
    ['brown rice', true],
  ])
})

it('does not mark ingredients that were already on the list for another reason', () => {
  const { result } = renderHook(() => useScanFlow())

  act(() => {
    result.current.addIngredient('eggs')
  })
  act(() => {
    result.current.cookWithLeftover(['leftover fried rice'])
  })

  expect(result.current.ingredients.map((item) => [item.name, item.useSoon === true])).toEqual([
    ['eggs', false],
    ['leftover fried rice', true],
  ])
})
