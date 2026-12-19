import { Outlet } from 'react-router'
import { EmptyState } from '../components/EmptyState'
import { useCatalogue } from '../store/useCatalogue'
import styles from './CatalogueGate.module.css'

/** The bag needs prices before it can show anything, so these screens wait for the catalogue. */
export function CatalogueGate() {
  const { status, load } = useCatalogue()

  if (status === 'ready') return <Outlet />

  if (status === 'failed') {
    return (
      <EmptyState
        as="h1"
        title="We couldn’t get today’s prices"
        action={
          <button type="button" className="button" onClick={() => void load()}>
            Try again
          </button>
        }
      >
        Check your internet connection. Nothing in your bag is lost.
      </EmptyState>
    )
  }

  return (
    <div className={styles.skeleton} aria-busy="true">
      <span className="visually-hidden">Loading your bag</span>
      <i />
      <i />
      <i />
    </div>
  )
}
