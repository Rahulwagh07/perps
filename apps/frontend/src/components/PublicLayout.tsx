import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { WaveField } from './landing/WaveField'

export function PublicLayout({ actions, children }: {
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="landing">
      <nav className="nav wrap">
        <Link to="/" className="wordmark" aria-label="Perps home">
          <svg width="36" height="32" viewBox="0 0 36 32" fill="currentColor" aria-hidden>
            <path d="M0 28 12 4h8L8 28zm11 0L23 4h8L19 28zm11 0 9-18 4 8-5 10z" />
          </svg>
          Perps
        </Link>
        {actions}
      </nav>
      <main className="hero">
        <WaveField />
        {children}
      </main>
    </div>
  )
}
