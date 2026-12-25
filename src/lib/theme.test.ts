import { afterEach, describe, expect, it, vi } from 'vitest'
import { resolvedTheme, setTheme, storedTheme, switchTheme } from './theme'

afterEach(() => {
  Reflect.deleteProperty(document, 'startViewTransition')
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

describe('theme', () => {
  it('follows the device until the user chooses', () => {
    expect(storedTheme()).toBeNull()
    expect(resolvedTheme()).toBe('light')
  })

  it('remembers and applies a chosen theme', () => {
    setTheme('dark')
    expect(storedTheme()).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(resolvedTheme()).toBe('dark')
  })

  it('switches instantly when view transitions are unavailable', () => {
    switchTheme('dark', { x: 10, y: 10 })
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('handles a skipped view transition instead of leaving a rejection unhandled', () => {
    const ready = Promise.reject(new Error('Transition was skipped'))
    const handlers: ReturnType<typeof vi.fn>[] = []
    const then = ready.then.bind(ready)
    vi.spyOn(ready, 'then').mockImplementation((onReady, onFail) => {
      const next = then(onReady, onFail)
      handlers.push(vi.spyOn(next, 'catch'))
      return next
    })
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: (update: () => void) => {
        update()
        return { ready }
      },
    })
    switchTheme('dark', { x: 10, y: 10 })
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(handlers).toHaveLength(1)
    expect(handlers[0]).toHaveBeenCalledTimes(1)
  })
})
