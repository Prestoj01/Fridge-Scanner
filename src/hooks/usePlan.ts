import { useSyncExternalStore } from 'react'
import { currentPlan, loadPlan, storePlan, type PlanEntry } from '../lib/mealPlan'

const listeners = new Set<() => void>()
let current: PlanEntry[] | null = null

function read(): PlanEntry[] {
  current ??= currentPlan(loadPlan())
  return current
}

export function setPlan(next: PlanEntry[]): void {
  current = next
  storePlan(next)
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** The week's meal plan, shared by recipe cards, the header, and the plan page. */
export function usePlan(): PlanEntry[] {
  return useSyncExternalStore(subscribe, read, read)
}

/** For tests: read storage again next time. */
export function resetPlan(): void {
  current = null
}
