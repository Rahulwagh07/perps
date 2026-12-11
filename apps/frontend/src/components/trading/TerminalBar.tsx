import type { ReactNode } from 'react'
import { Brand } from '../Brand'

export function TerminalBar({ children }: { children?: ReactNode }) {
  return (
    <header className="desk-header">
      <Brand />
      <span className="desk-title">Terminal</span>
      {children}
    </header>
  )
}
