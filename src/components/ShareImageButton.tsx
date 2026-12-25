import { ImageDown } from 'lucide-react'
import { useState } from 'react'
import { isChunkLoadError, retryOnce } from '../lib/chunkLoad'
import type { Recipe } from '../types'
import { Icon } from './Icon'

// The canvas renderer is only needed here, so it loads on first use; a failed
// download is tried once more, like the lazily loaded pages.
const loadRenderer = retryOnce(() => import('../lib/shareImage'))

type Failure = 'download' | 'render' | null

/** Makes a recipe-card image and shares it, or downloads it where sharing files is not possible. */
export function ShareImageButton({ recipe, index }: { recipe: Recipe; index: number }) {
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<Failure>(null)

  const make = async () => {
    setBusy(true)
    setFailure(null)
    try {
      const { imageFileName, renderRecipeImage } = await loadRenderer()
      const blob = await renderRecipeImage(recipe, index)
      const file = new File([blob], imageFileName(recipe.title), { type: 'image/png' })
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: recipe.title })
          return
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') return
        }
      }
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = file.name
      link.click()
      window.setTimeout(() => {
        URL.revokeObjectURL(url)
      }, 1000)
    } catch (error) {
      setFailure(isChunkLoadError(error) ? 'download' : 'render')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="button button--ghost share-button"
        disabled={busy}
        aria-busy={busy}
        onClick={() => void make()}
      >
        <Icon icon={ImageDown} size={16} />
        {busy ? 'Making image…' : failure ? 'Try again' : 'Save as image'}
      </button>
      {/* Screen readers do not announce a button's label changing. */}
      <span className="visually-hidden" role="status">
        {failure === 'download'
          ? 'The image maker could not be downloaded. Check your connection, or reload the page.'
          : failure === 'render'
            ? 'The image could not be made. Try again.'
            : ''}
      </span>
    </>
  )
}
