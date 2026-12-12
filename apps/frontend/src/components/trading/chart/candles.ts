import type { CandlestickData, Time } from 'lightweight-charts'
import { api } from '@/lib/api'
import type { ChartInterval } from '@/lib/constants'
import { fromScale } from '@/lib/utils'
import type { Market } from '@/store/market'

export async function loadCandles(
  market: Market,
  interval: ChartInterval,
  hasTrade: boolean,
  signal: AbortSignal
) {
  // Historical fills are already in display units. Only socket prices need scaling.
  const { data } = await api.get<CandlestickData[]>('/klines', {
    params: { marketId: market.id, interval },
    signal,
  })
  signal.throwIfAborted()
  if (data.length || hasTrade) return { bars: data, source: 'local' } as const

  // Reference prices are for display only, never for orders or account valuation.
  const symbol = market.slug
    .replace(/_PERP$/i, '')
    .replace(/[-_]/g, '')
    .toUpperCase()
  const params = new URLSearchParams({ symbol, interval, limit: '92' })
  const response = await fetch(
    'https://fapi.binance.com/fapi/v1/markPriceKlines?' + params,
    {
      signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    }
  )
  const rows: [number, string, string, string, string][] = response.ok
    ? await response.json()
    : []
  const bars = rows.map(([time, open, high, low, close]) => ({
    time: (time / 1000) as Time,
    open: Number(open),
    high: Number(high),
    low: Number(low),
    close: Number(close),
  }))
  return { bars, source: bars.length ? 'reference' : 'empty' } as const
}

export function updateCandle(
  last: CandlestickData | undefined,
  trade: number,
  interval: ChartInterval,
  now = Date.now()
): CandlestickData {
  const price = fromScale(trade)
  const duration = parseInt(interval, 10) * 60
  const time = Math.floor(now / 1000 / duration) * duration
  if (!last || time > Number(last.time)) {
    return {
      time: time as Time,
      open: price,
      high: price,
      low: price,
      close: price,
    }
  }
  return {
    ...last,
    high: Math.max(last.high, price),
    low: Math.min(last.low, price),
    close: price,
  }
}
