import { afterEach, describe, expect, it, vi } from 'vitest'
import { ChunkLoadError, isChunkLoadError, retryOnce } from './chunkLoad'

afterEach(() => {
  vi.useRealTimers()
})

describe('retryOnce', () => {
  it('returns the first result without retrying', async () => {
    const load = vi.fn(() => Promise.resolve('ok'))
    await expect(retryOnce(load, 0)()).resolves.toBe('ok')
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('tries again after a failed download', async () => {
    vi.useFakeTimers()
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new TypeError('Failed to fetch dynamically imported module'))
      .mockResolvedValueOnce('ok')
    const result = retryOnce(load, 500)()
    await vi.advanceTimersByTimeAsync(500)
    await expect(result).resolves.toBe('ok')
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('reports a ChunkLoadError when the retry fails too', async () => {
    const cause = new TypeError('offline')
    const load = vi.fn(() => Promise.reject(cause))
    const error: unknown = await retryOnce(load, 0)().catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(ChunkLoadError)
    expect(isChunkLoadError(error)).toBe(true)
    expect((error as Error).cause).toBe(cause)
    expect(load).toHaveBeenCalledTimes(2)
  })
})

describe('isChunkLoadError', () => {
  it('ignores other errors', () => {
    expect(isChunkLoadError(new Error('boom'))).toBe(false)
    expect(isChunkLoadError('ChunkLoadError')).toBe(false)
  })
})
