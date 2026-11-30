import { useSyncExternalStore } from 'react'
import { loadLeftovers, storeLeftovers, type Leftover } from '../lib/leftovers'

const listeners = new Set<() => void>()
let current: Leftover[] | null = null

function read(): Leftover[] {
  current ??= loadLeftovers()
  return current
}

export function setLeftovers(next: Leftover[]): void {
  current = next
  storeLeftovers(next)
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Saved leftovers, shared by cooking mode and the review step. */
export function useLeftovers(): Leftover[] {
  return useSyncExternalStore(subscribe, read, read)
}

/** For tests: read storage again next time. */
export function resetLeftovers(): void {
  current = null
}
