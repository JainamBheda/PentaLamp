import { useSearchParams } from 'react-router'
import { COLOURS, WEAVES } from '../../data/weaves'
import { PRICE_BANDS, SORTS, type BrowseQuery } from '../../domain/browse'

const known = <Id extends string>(options: { id: Id }[], value: string | null): Id | null =>
  options.find((option) => option.id === value)?.id ?? null

const PARAM: Record<keyof BrowseQuery, string> = {
  search: 'q',
  weave: 'weave',
  colour: 'colour',
  priceBand: 'price',
  savedOnly: 'saved',
  sort: 'sort',
}

/**
 * Filters live in the URL, so they survive a refresh, can be shared, and the
 * back button works. Unknown values are ignored.
 */
export function useBrowseQuery() {
  const [params, setParams] = useSearchParams()

  const query: BrowseQuery = {
    search: params.get(PARAM.search) ?? '',
    weave: known(WEAVES, params.get(PARAM.weave)),
    colour: known(COLOURS, params.get(PARAM.colour)),
    priceBand: known(PRICE_BANDS, params.get(PARAM.priceBand)),
    savedOnly: params.get(PARAM.savedOnly) === '1',
    sort: known(SORTS, params.get(PARAM.sort)) ?? 'featured',
  }

  function update(changes: Partial<BrowseQuery>) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(changes)) {
          const name = PARAM[key as keyof BrowseQuery]
          if (!value || value === 'featured') next.delete(name)
          else next.set(name, value === true ? '1' : String(value))
        }
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

  const hasFilters = Boolean(query.search || query.weave || query.colour || query.priceBand)
  const clearFilters = () => update({ search: '', weave: null, colour: null, priceBand: null })

  return { query, update, hasFilters, clearFilters }
}
