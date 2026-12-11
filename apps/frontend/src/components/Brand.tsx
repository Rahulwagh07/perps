import { Link } from 'react-router-dom'

export function Brand() {
  return (
    <Link to="/" className="wordmark" aria-label="Perps home">
      <svg
        width="36"
        height="32"
        viewBox="0 0 36 32"
        fill="currentColor"
        aria-hidden
      >
        <path d="M0 28 12 4h8L8 28zm11 0L23 4h8L19 28zm11 0 9-18 4 8-5 10z" />
      </svg>
      Perps
    </Link>
  )
}
