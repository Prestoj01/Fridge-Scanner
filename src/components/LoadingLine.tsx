import { useEffect, useState } from 'react'

interface LoadingLineProps {
  label: string
  /** Wait this long before showing anything, so fast loads do not flash. */
  delayMs?: number
}

/**
 * A quiet "Loading…" line for lazily loaded screens. It stays hidden for a
 * moment, so it only appears when the network is slow.
 */
export function LoadingLine({ label, delayMs = 400 }: LoadingLineProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const id = window.setTimeout(() => {
      setVisible(true)
    }, delayMs)
    return () => {
      window.clearTimeout(id)
    }
  }, [delayMs])

  if (!visible) return null
  return (
    <p className="loading-line" role="status">
      <span className="spinner" aria-hidden="true" />
      {label}
    </p>
  )
}
