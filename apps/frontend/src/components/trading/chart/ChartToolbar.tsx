import { CHART_INTERVALS, type ChartInterval } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface Props {
  market: string
  interval: ChartInterval
  onChange: (interval: ChartInterval) => void
}

export function ChartToolbar({ market, interval, onChange }: Props) {
  return (
    <div className="flex items-center gap-2 border-b border-zinc-800 px-2 py-1.5">
      <h2 className="text-sm font-semibold text-zinc-100">{market}</h2>
      <div role="group" aria-label="Chart interval" className="flex gap-0.5">
        {CHART_INTERVALS.map(value => (
          <button
            key={value}
            aria-pressed={interval === value}
            onClick={() => onChange(value)}
            className={cn(
              'rounded px-2 py-1 text-xs font-medium transition-colors',
              interval === value
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            )}
          >
            {value}
          </button>
        ))}
      </div>
    </div>
  )
}
