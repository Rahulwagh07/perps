import { useEffect, useRef, useState } from 'react'
import type { CandlestickData } from 'lightweight-charts'
import type { ChartInterval } from '@/lib/constants'
import { useInstrument } from '../instrument'
import { loadCandles, updateCandle } from './candles'
import { createCandleChart } from './createCandleChart'

type Source = 'loading' | 'local' | 'reference' | 'empty' | 'error'

export function useCandleChart(interval: ChartInterval) {
  const { activeMarket, depth, sampleCandles } = useInstrument()
  const container = useRef<HTMLDivElement>(null)
  const view = useRef<ReturnType<typeof createCandleChart> | null>(null)
  const last = useRef<CandlestickData | undefined>(undefined)
  const [source, setSource] = useState<Source>('loading')
  const trade = depth.lastTradedPrice
  const hasTrade = !!trade && trade > 0

  useEffect(() => {
    if (!container.current) return
    const chart = createCandleChart(container.current, !!sampleCandles)
    view.current = chart
    return () => {
      chart.destroy()
      view.current = null
    }
  }, [sampleCandles])

  useEffect(() => {
    const chart = view.current
    if (!chart) return
    const { series, scale } = chart
    const controller = new AbortController()
    const { signal } = controller
    let refresh: number | undefined

    async function reload() {
      try {
        const { bars, source } = sampleCandles
          ? { bars: sampleCandles(interval), source: 'local' as const }
          : await loadCandles(activeMarket, interval, hasTrade, signal)
        if (signal.aborted) return
        series.setData(bars)
        last.current = source === 'local' ? bars.at(-1) : undefined
        setSource(source)
        if (bars.length > 100) {
          scale.setVisibleLogicalRange({
            from: bars.length - 100,
            to: bars.length + 2,
          })
        } else if (bars.length) scale.fitContent()
        if (source !== 'reference') return
      } catch {
        if (signal.aborted) return
        series.setData([])
        setSource('error')
      }
      refresh = window.setTimeout(reload, 60000)
    }
    reload()
    return () => {
      controller.abort()
      window.clearTimeout(refresh)
    }
  }, [activeMarket, interval, sampleCandles, hasTrade])

  useEffect(() => {
    if (
      !view.current ||
      sampleCandles ||
      source !== 'local' ||
      !trade ||
      trade <= 0
    )
      return
    last.current = updateCandle(last.current, trade, interval)
    view.current.series.update(last.current)
  }, [trade, interval, source, sampleCandles])

  function clear() {
    setSource('loading')
    view.current?.series.setData([])
  }

  return { container, source, clear }
}
