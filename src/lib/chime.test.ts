import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { playChime } from './chime'

/** Just enough of the Web Audio API for playChime. */
function fakeAudioContext(close: () => Promise<void>) {
  const param = { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }
  const node = () => ({
    type: '',
    frequency: param,
    gain: param,
    connect: vi.fn(function (this: unknown, target: unknown) {
      return target
    }),
    start: vi.fn(),
    stop: vi.fn(),
  })
  return class {
    currentTime = 0
    destination = {}
    createOscillator = node
    createGain = node
    close = close
  }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('closes the audio context after the chime', () => {
  const close = vi.fn(() => Promise.resolve())
  vi.stubGlobal('AudioContext', fakeAudioContext(close))
  playChime()
  expect(close).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1500)
  expect(close).toHaveBeenCalledOnce()
})

it('handles a failed close instead of leaving the rejection unhandled', () => {
  const failed = Promise.reject(new DOMException('Already closed', 'InvalidStateError'))
  const handled = vi.spyOn(failed, 'catch')
  vi.stubGlobal(
    'AudioContext',
    fakeAudioContext(() => failed),
  )
  playChime()
  vi.advanceTimersByTime(1500)
  expect(handled).toHaveBeenCalledOnce()
})
