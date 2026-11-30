import type { ReactNode } from 'react'
import { JournalProvider } from '../components/JournalProvider'
import { SavedProvider } from '../components/SavedProvider'
import { ShoppingProvider } from '../components/ShoppingProvider'

/** The app's data providers, for rendering components on their own in tests. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SavedProvider>
      <ShoppingProvider>
        <JournalProvider>{children}</JournalProvider>
      </ShoppingProvider>
    </SavedProvider>
  )
}
