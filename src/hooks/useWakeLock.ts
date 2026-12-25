import { useEffect } from 'react'

function release(sentinel: WakeLockSentinel | null): void {
  // A failed release leaves nothing to clean up; the browser drops the lock on hide anyway.
  sentinel?.release().catch(() => undefined)
}

/** Keeps the screen awake while mounted, where the browser allows it. */
export function useWakeLock(): void {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null
    let pending = false
    let active = true

    const request = async () => {
      if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return
      // One request at a time, and none while a lock is still held.
      if (pending || (lock && !lock.released)) return
      pending = true
      try {
        const next = await navigator.wakeLock.request('screen')
        if (active) lock = next
        else release(next)
      } catch {
        // Denied (battery saver, unsupported): the screen may sleep. Nothing else to do.
      } finally {
        pending = false
      }
    }

    // The lock is dropped whenever the tab is hidden, so ask again on return.
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void request()
    }

    void request()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', onVisibility)
      release(lock)
    }
  }, [])
}
