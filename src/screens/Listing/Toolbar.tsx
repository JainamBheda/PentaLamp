import { Icon } from '../../components/Icon'
import { COLOURS } from '../../data/weaves'
import { PRICE_BANDS, SORTS, type BrowseQuery, type PriceBandId, type SortId } from '../../domain/browse'
import styles from './Toolbar.module.css'

interface ToolbarProps {
  query: BrowseQuery
  onChange: (changes: Partial<BrowseQuery>) => void
}

export function Toolbar({ query, onChange }: ToolbarProps) {
  return (
    <form className={styles.toolbar} role="search" onSubmit={(event) => event.preventDefault()}>
      <label className={styles.search}>
        <span className="visually-hidden">Search sarees</span>
        <Icon name="search" size={20} />
        <input type="search" placeholder="Search silk, pink, leheriya" value={query.search} onChange={(event) => onChange({ search: event.target.value })} />
      </label>

      <label className={styles.select}>
        <span className="visually-hidden">Price</span>
        <select value={query.priceBand ?? ''} onChange={(event) => onChange({ priceBand: (event.target.value || null) as PriceBandId | null })}>
          <option value="">Any price</option>
          {PRICE_BANDS.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <Icon name="chevron" size={18} />
      </label>

      <label className={styles.select}>
        <span className="visually-hidden">Sort by</span>
        <select value={query.sort} onChange={(event) => onChange({ sort: event.target.value as SortId })}>
          {SORTS.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <Icon name="chevron" size={18} />
      </label>

      <ul className={styles.colours} aria-label="Colour">
        {COLOURS.map(({ id, label, swatch }) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={query.colour === id}
              aria-label={label}
              title={label}
              onClick={() => onChange({ colour: query.colour === id ? null : id })}
            >
              <span style={{ background: swatch }} />
            </button>
          </li>
        ))}
      </ul>
    </form>
  )
}
