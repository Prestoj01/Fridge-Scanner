import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useWakeLock } from './useWakeLock'

interface FakeSentinel {
  released: boolean
  release: ReturnType<typeof vi.fn>
}

function fakeSentinel(releaseResult: () => Promise<void> = () => Promise.resolve()): FakeSentinel {
  const sentinel: FakeSentinel = {
    released: false,
    release: vi.fn(() => {
      sentinel.released = true
      return releaseResult()
    }),
  }
  return sentinel
}

function installWakeLock(request: () => Promise<FakeSentinel>) {
  const mock = vi.fn(request)
  Object.defineProperty(navigator, 'wakeLock', { value: { request: mock }, configurable: true })
  return mock
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'wakeLock')
})

it('does not ask twice while the first request is still pending', async () => {
  let resolve: (sentinel: FakeSentinel) => void = () => undefined
  const request = installWakeLock(() => new Promise((r) => (resolve = r)))
  const { unmount } = renderHook(() => {
    useWakeLock()
  })
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  expect(request).toHaveBeenCalledTimes(1)

  const sentinel = fakeSentinel()
  await act(async () => {
    resolve(sentinel)
    await Promise.resolve()
  })
  unmount()
  expect(sentinel.release).toHaveBeenCalledTimes(1)
})

it('asks again once the held lock has been released', async () => {
  const first = fakeSentinel()
  const request = installWakeLock(() => Promise.resolve(first))
  renderHook(() => {
    useWakeLock()
  })
  await act(async () => {
    await Promise.resolve()
  })
  first.released = true
  await act(async () => {
    document.dispatchEvent(new Event('visibilitychange'))
    await Promise.resolve()
  })
  expect(request).toHaveBeenCalledTimes(2)
})

it('handles a failed release on unmount', async () => {
  let handled: ReturnType<typeof vi.fn> | undefined
  const sentinel = fakeSentinel(() => {
    // Created only when release() is called, so the test itself leaves nothing unhandled.
    const failure = Promise.reject(new Error('already gone'))
    handled = vi.spyOn(failure, 'catch')
    return failure
  })
  installWakeLock(() => Promise.resolve(sentinel))
  const { unmount } = renderHook(() => {
    useWakeLock()
  })
  await act(async () => {
    await Promise.resolve()
  })
  unmount()
  expect(sentinel.release).toHaveBeenCalledTimes(1)
  expect(handled).toHaveBeenCalledTimes(1)
})
