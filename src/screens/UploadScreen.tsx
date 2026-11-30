import { Cover } from '../components/Cover'
import { LeftoversPanel } from '../components/LeftoversPanel'
import { ResumeCard } from '../components/ResumeCard'
import { RevealText } from '../components/RevealText'
import { useScreenFocus } from '../hooks/useScreenFocus'
import type { Leftover } from '../lib/leftovers'

interface UploadScreenProps {
  onEnterManually: () => void
  /** Ingredient names remembered from the last visit. */
  savedNames: readonly string[]
  onClearSaved: () => void
  onCookLeftover?: (item: Leftover) => void
}

/** The first screen: pick up where you left off, or start a new list. */
export default function UploadScreen({
  onEnterManually,
  savedNames,
  onClearSaved,
  onCookLeftover,
}: UploadScreenProps) {
  const headingRef = useScreenFocus<HTMLHeadingElement>()
  return (
    <section className="screen" aria-labelledby="upload-heading">
      <Cover />
      {savedNames.length > 0 && (
        <ResumeCard names={savedNames} onContinue={onEnterManually} onClear={onClearSaved} />
      )}
      {onCookLeftover && <LeftoversPanel onCook={onCookLeftover} />}
      <header className="screen__header">
        <h2 id="upload-heading" ref={headingRef} tabIndex={-1}>
          <RevealText text="Turn what you have into a *healthy meal*" />
        </h2>
        <p className="screen__intro">
          List the ingredients in your fridge or pantry and get recipes with step-by-step
          instructions.
        </p>
      </header>
      <div className="screen__actions">
        <button type="button" className="button button--primary" onClick={onEnterManually}>
          Type your ingredients
        </button>
      </div>
    </section>
  )
}
