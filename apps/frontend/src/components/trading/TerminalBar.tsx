import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Brand } from '../Brand'

export function TerminalBar({ children }: { children?: ReactNode }) {
  return (
    <header className="desk-header flex min-h-[46px] flex-none items-center gap-[18px] border-b border-[#29292f] bg-[#0c0c0e] px-3 py-1.5 text-[#f4f4fa] max-[721px]:gap-1.5 max-[721px]:px-2">
      <Brand />
      <span
        className={cn(
          'border-l border-[#303036] pl-[18px] font-plex-mono text-[11px] font-medium uppercase tracking-[.04em] text-lavender',
          children && 'max-[721px]:hidden'
        )}
      >
        Terminal
      </span>
      {children}
    </header>
  )
}
