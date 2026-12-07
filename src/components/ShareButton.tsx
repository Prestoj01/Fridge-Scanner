import { Check, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { recipeLink } from '../lib/shareLink'
import type { Recipe } from '../types'
import { Icon } from './Icon'

/** Shares a link to the recipe with the device share sheet, or copies it. */
export function ShareButton({ recipe }: { recipe: Recipe }) {
  const [copied, setCopied] = useState(false)
  // Shown when the browser blocks the clipboard, so the link can be copied by hand.
  const [manualUrl, setManualUrl] = useState<string | null>(null)
  const linkRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => {
      setCopied(false)
    }, 2000)
    return () => {
      window.clearTimeout(id)
    }
  }, [copied])

  useEffect(() => {
    if (!manualUrl) return
    linkRef.current?.focus()
    linkRef.current?.select()
  }, [manualUrl])

  const share = async () => {
    const url = recipeLink(recipe)
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: recipe.title, text: recipe.summary, url })
        return
      } catch (error) {
        // The user closed the sheet: do nothing. Otherwise fall back to copying.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setManualUrl(null)
      setCopied(true)
    } catch {
      setManualUrl(url)
    }
  }

  return (
    <>
      <button
        type="button"
        className="button button--ghost share-button"
        onClick={() => void share()}
      >
        <Icon icon={copied ? Check : Share2} size={16} />
        {copied ? 'Link copied' : 'Share'}
      </button>
      {/* Screen readers do not announce a button's label changing. */}
      <span className="visually-hidden" role="status">
        {copied ? 'Link copied' : ''}
      </span>
      {manualUrl && (
        <label className="share-link">
          <span className="share-link__label">Copy this link to share the recipe</span>
          <input
            ref={linkRef}
            type="text"
            readOnly
            value={manualUrl}
            onFocus={(event) => {
              event.currentTarget.select()
            }}
          />
        </label>
      )}
    </>
  )
}
