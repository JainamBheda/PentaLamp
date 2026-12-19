import { useRef, useState } from 'react'
import { EmptyState } from '../../components/EmptyState'
import { texture } from '../../data/textures'
import { weaveById } from '../../data/weaves'
import { browse } from '../../domain/browse'
import type { Product, WeaveId } from '../../domain/types'
import { useBag } from '../../store/useBag'
import { useCatalogue } from '../../store/useCatalogue'
import { AddToBagSheet } from './AddToBagSheet'
import { ProductCard, ProductCardSkeleton } from './ProductCard'
import { Shelf } from './Shelf'
import { Toolbar } from './Toolbar'
import { useBrowseQuery } from './useBrowseQuery'
import styles from './Listing.module.css'

export function Listing() {
  const { status, products, load } = useCatalogue()
  const { wishlist, toggleWishlist } = useBag()
  const { query, update, hasFilters, clearFilters } = useBrowseQuery()
  const [chosen, setChosen] = useState<Product | null>(null)
  const results = useRef<HTMLElement>(null)

  const matches = browse(products, query, wishlist)
  const weave = query.weave && weaveById(query.weave)
  const Heading = query.savedOnly ? 'h1' : 'h2'

  function openFold(id: WeaveId | null) {
    update({ weave: id })
    if (id) results.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <title>{query.savedOnly ? 'Saved sarees | PentaLamp' : 'PentaLamp by Panchdeep Sarees'}</title>

      {!query.savedOnly && (
        <>
          <section className={`${styles.hero} on-ink`}>
            <div className={styles.pitch}>
              <h1>
                <span>Point at one.</span> <span>We’ll open it.</span>
              </h1>
              <p>That’s how a saree shop works. Eight weaves are folded on our shelf. Tap a fold to see what’s inside.</p>
            </div>
            <Shelf products={products} open={query.weave} onOpen={openFold} />
          </section>
          <div className="temple-border" />
        </>
      )}

      <section ref={results} className={styles.results} aria-labelledby="results-heading">
        <div className={styles.heading}>
          <Heading id="results-heading">{query.savedOnly ? 'Saved sarees' : (weave?.label ?? 'The whole shelf')}</Heading>
          {weave && (
            <>
              {/* Keyed so a newly chosen saree unfolds again. */}
              <div key={weave.id} className={styles.unfolded} style={texture(weave.id, 56)} />
              <p>{weave.note}</p>
            </>
          )}
        </div>

        <Toolbar query={query} onChange={update} />

        <div className={styles.status}>
          <p role="status">{status === 'ready' && `${matches.length} ${matches.length === 1 ? 'saree' : 'sarees'}`}</p>
          {hasFilters && (
            <button type="button" className="text-button" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        {status === 'loading' && (
          <div className={styles.grid} aria-busy="true">
            <span className="visually-hidden">Loading sarees</span>
            {Array.from({ length: 8 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        )}

        {status === 'failed' && (
          <EmptyState
            title="The shelf didn’t load"
            action={
              <button type="button" className="button" onClick={() => void load()}>
                Try again
              </button>
            }
          >
            Check your internet connection. Your bag and saved sarees are safe.
          </EmptyState>
        )}

        {status === 'ready' && matches.length === 0 && query.savedOnly && wishlist.length === 0 && (
          <EmptyState
            title="Nothing saved yet"
            action={
              <button type="button" className="button" onClick={() => update({ savedOnly: false })}>
                See all sarees
              </button>
            }
          >
            Tap the heart on any saree and it will wait for you here.
          </EmptyState>
        )}

        {status === 'ready' && matches.length === 0 && (!query.savedOnly || wishlist.length > 0) && (
          <EmptyState
            title="Nothing folded like that"
            action={
              <button type="button" className="button" onClick={clearFilters}>
                Clear filters
              </button>
            }
          >
            {query.search ? `No saree matches “${query.search}” with these filters.` : 'No saree matches all of these filters together.'} Try
            removing one.
          </EmptyState>
        )}

        {matches.length > 0 && (
          <ul className={styles.grid}>
            {matches.map((product, index) => (
              <li key={product.id}>
                <ProductCard
                  product={product}
                  eager={index < 4}
                  isSaved={wishlist.includes(product.id)}
                  onChoose={() => setChosen(product)}
                  onToggleSaved={() => toggleWishlist(product.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      {chosen && <AddToBagSheet product={chosen} onClose={() => setChosen(null)} />}
    </>
  )
}
