import { useState } from 'react'
import type { ChartInterval } from '@/lib/constants'
import { ChartToolbar } from './chart/ChartToolbar'
import { useCandleChart } from './chart/useCandleChart'
import { useInstrument } from './instrument'

const messages = {
  loading: 'Loading chart…',
  empty: 'Waiting for the first trade',
  error: 'Chart unavailable',
}

export function Chart() {
  const { activeMarket } = useInstrument()
  const [interval, setIntervalValue] = useState<ChartInterval>('15m')
  const { container, source, clear } = useCandleChart(interval)

  function changeInterval(next: ChartInterval) {
    if (next === interval) return
    clear()
    setIntervalValue(next)
  }

  return (
    <div className="flex h-full w-full flex-col">
      <ChartToolbar
        market={activeMarket.slug.replace('_PERP', '').replace('_', '/')}
        interval={interval}
        onChange={changeInterval}
      />
      <div className="relative flex-1">
        {source === 'reference' && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 bg-[#101012dc] p-1 font-plex-mono text-[10px] font-medium uppercase tracking-[.04em] text-lavender">
            Binance mark price · 1m refresh
          </span>
        )}
        {source !== 'local' && source !== 'reference' && (
          <div
            className="absolute inset-0 z-10 grid place-items-center bg-zinc-950/80 text-zinc-400"
            role="status"
          >
            {messages[source]}
          </div>
        )}
        <div ref={container} className="absolute inset-0" />
      </div>
    </div>
  )
}
