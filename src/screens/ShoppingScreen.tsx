import { Check, ChevronLeft, Copy, Share2, X } from 'lucide-react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { useEffect, useState, type SyntheticEvent } from 'react'
import { EmptyState } from '../components/EmptyState'
import { Food } from '../components/food/Food'
import { Icon } from '../components/Icon'
import { Notice } from '../components/Notice'
import { RevealText } from '../components/RevealText'
import { useScreenFocus } from '../hooks/useScreenFocus'
import { foodKind } from '../lib/foodKind'
import { useShopping } from '../lib/shoppingContext'
import { groupByAisle } from '../lib/aisles'
import { addOutcome, listAsText, MAX_SHOPPING_ITEMS, type AddOutcome } from '../lib/shoppingList'

interface ShoppingScreenProps {
  onClose: () => void
}

export default function ShoppingScreen({ onClose }: ShoppingScreenProps) {
  const headingRef = useScreenFocus<HTMLHeadingElement>()
  const { items, add, toggle, remove, clearChecked } = useShopping()
  const calm = useReducedMotion() ?? false
  const [draft, setDraft] = useState('')
  // What happened to the last typed names that were not added.
  const [skipped, setSkipped] = useState<AddOutcome | null>(null)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copied = copyState === 'copied'
  const open = items.filter((item) => !item.checked).length
  const anyChecked = items.some((item) => item.checked)
  const full = items.length >= MAX_SHOPPING_ITEMS
  const canShare = typeof navigator.share === 'function'

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => {
      setCopyState('idle')
    }, 2000)
    return () => {
      window.clearTimeout(id)
    }
  }, [copied])

  const handleAdd = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const names = draft.split(',')
    const outcome = addOutcome(items, names)
    setSkipped(outcome.alreadyListed.length > 0 || outcome.noRoom.length > 0 ? outcome : null)
    add(names, null)
    setDraft('')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(listAsText(items))
      setCopyState('copied')
    } catch {
      // Clipboard blocked or unavailable (for example, outside HTTPS).
      setCopyState('failed')
    }
  }

  const share = async () => {
    try {
      await navigator.share({ title: 'Shopping list', text: listAsText(items) })
    } catch (error) {
      // The user closed the share sheet: do nothing. Otherwise fall back to copying.
      if (error instanceof DOMException && error.name === 'AbortError') return
      await copy()
    }
  }

  return (
    <section className="screen" aria-labelledby="list-heading">
      <button type="button" className="button button--ghost back-link" onClick={onClose}>
        <Icon icon={ChevronLeft} />
        Back to cooking
      </button>
      <header className="screen__header">
        <h2 id="list-heading" ref={headingRef} tabIndex={-1}>
          <RevealText text="Your *shopping* list" />
        </h2>
        {items.length > 0 && (
          <p className="screen__intro">
            {open === 0 ? 'All done. Nice shopping.' : `${String(open)} to pick up.`}
          </p>
        )}
      </header>

      <form className="input-group" onSubmit={handleAdd}>
        <input
          type="text"
          value={draft}
          placeholder="olive oil, lemons"
          aria-label="Add to shopping list"
          autoComplete="off"
          maxLength={200}
          onChange={(event) => {
            setDraft(event.target.value)
            setSkipped(null)
          }}
        />
        <button type="submit" className="button" disabled={draft.trim() === '' || full}>
          Add
        </button>
      </form>
      {skipped && skipped.alreadyListed.length > 0 && (
        <Notice>{`Already on your list: ${skipped.alreadyListed.join(', ')}.`}</Notice>
      )}
      {skipped && skipped.noRoom.length > 0 && (
        <Notice>{`Not added, the list is full: ${skipped.noRoom.join(', ')}.`}</Notice>
      )}
      {full && (
        <Notice>
          {`Your list is full at ${String(MAX_SHOPPING_ITEMS)} items. Clear checked items or remove some to add more.`}
        </Notice>
      )}

      {items.length === 0 ? (
        <EmptyState
          food="milk"
          title="Nothing to buy"
          description="Add missing ingredients from any recipe, or type your own above."
        />
      ) : (
        <div className="shopping" aria-label="Shopping list" role="group">
          {groupByAisle(items).map((group) => (
            <section key={group.aisle} className="shopping__aisle" aria-label={group.aisle}>
              <h3 className="shopping__aisle-title kicker">{group.aisle}</h3>
              <ul className="shopping__list">
                <AnimatePresence mode="popLayout" initial={false}>
                  {group.items.map((item) => (
                    <m.li
                      key={item.id}
                      layout
                      className={`shopping__item${item.checked ? ' shopping__item--checked' : ''}`}
                      initial={calm ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
                    >
                      <label className="shopping__check">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => {
                            toggle(item.id)
                          }}
                        />
                        <span className="shopping__box" aria-hidden="true">
                          {item.checked && <Icon icon={Check} size={16} />}
                        </span>
                        <Food kind={foodKind(item.name)} size={32} shadow={false} />
                        <span className="shopping__name">
                          {item.name}
                          {item.forRecipe !== null && (
                            <span className="shopping__for kicker">for {item.forRecipe}</span>
                          )}
                        </span>
                      </label>
                      <button
                        type="button"
                        className="pantry__remove"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => {
                          remove(item.id)
                        }}
                      >
                        <Icon icon={X} size={20} />
                      </button>
                    </m.li>
                  ))}
                </AnimatePresence>
              </ul>
            </section>
          ))}
        </div>
      )}

      {items.length > 0 && (
        <div className="shopping__actions">
          {/* With everything checked off there is nothing left to copy or share. */}
          {open > 0 && (
            <button type="button" className="button" onClick={() => void copy()}>
              <Icon icon={copied ? Check : Copy} size={16} />
              {copied ? 'Copied' : 'Copy list'}
            </button>
          )}
          {open > 0 && canShare && (
            <button type="button" className="button" onClick={() => void share()}>
              <Icon icon={Share2} size={16} />
              Share
            </button>
          )}
          {anyChecked && (
            <button type="button" className="button button--ghost" onClick={clearChecked}>
              Clear checked
            </button>
          )}
        </div>
      )}
      <p className="visually-hidden" role="status">
        {copied ? 'List copied' : ''}
      </p>
      {copyState === 'failed' && items.length > 0 && (
        <Notice tone="error">
          Your browser blocked copying. Select the items and copy them yourself.
        </Notice>
      )}
    </section>
  )
}
