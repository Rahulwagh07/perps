import type { ReactNode } from 'react'
import { Brand } from './Brand'
import { WaveField } from './landing/WaveField'

export function PublicLayout({
  actions,
  children,
  below,
}: {
  actions?: ReactNode
  below?: ReactNode
  children: ReactNode
}) {
  return (
    <div id="top" className={below ? 'landing home' : 'landing'}>
      <nav className="nav wrap">
        <Brand />
        {actions}
      </nav>
      <main className="hero">
        <WaveField />
        {children}
      </main>
      {below}
    </div>
  )
}
