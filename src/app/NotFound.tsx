import { Link } from 'react-router'
import { EmptyState } from '../components/EmptyState'

export function NotFound() {
  return (
    <>
      <title>Page not found | PentaLamp</title>
      <EmptyState
        as="h1"
        title="This shelf is empty"
        action={
          <Link to="/" className="button">
            See all sarees
          </Link>
        }
      >
        There’s no page at this address. The sarees are one tap away.
      </EmptyState>
    </>
  )
}
