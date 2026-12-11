import { useEffect, useRef, useState } from 'react'
import { createChart, CandlestickSeries } from 'lightweight-charts'
import type {
  IChartApi,
  ISeriesApi,
  Time,
  CandlestickData,
} from 'lightweight-charts'
import { useInstrument } from './instrument'
import { api } from '../../lib/api'
import { CHART_INTERVALS, type ChartInterval } from '../../lib/constants'
import { fromScale } from '../../lib/utils'

export function Chart() {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const { activeMarket, depth, sampleCandles } = useInstrument()
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const lastCandleRef = useRef<CandlestickData | null>(null)
  const [interval, setIntervalVal] = useState<ChartInterval>('15m')
  const [source, setSource] = useState<
    'loading' | 'local' | 'reference' | 'empty' | 'error'
  >('loading')
  const lastTrade = depth.lastTradedPrice
  const hasTrade = !!lastTrade && lastTrade > 0
  useEffect(() => {
    if (!chartContainerRef.current) return
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: 'transparent' },
        textColor: '#A1A1AA',
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: '#242429' },
        horzLines: { color: '#242429' },
      },
      crosshair: {
        mode: 0,
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: '#242429',
      },
      rightPriceScale: {
        borderColor: '#242429',
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
    })

    const upColor = sampleCandles ? '#eeeefa' : '#10b981'
    const downColor = sampleCandles ? '#777786' : '#ef4444'
    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor,
      downColor,
      borderVisible: false,
      wickUpColor: upColor,
      wickDownColor: downColor,
    }) as unknown as ISeriesApi<'Candlestick'>

    chartRef.current = chart
    seriesRef.current = candlestickSeries

    const observer = new ResizeObserver(() => {
      const el = chartContainerRef.current
      if (el?.clientWidth && el.clientHeight) {
        chart.resize(el.clientWidth, el.clientHeight)
        if (sampleCandles) chart.timeScale().fitContent()
      }
    })
    observer.observe(chartContainerRef.current)
    return () => {
      observer.disconnect()
      chart.remove()
    }
  }, [sampleCandles])

  useEffect(() => {
    const series = seriesRef.current
    if (!series) return
    const controller = new AbortController()
    const { signal } = controller
    let refresh: number | undefined
    function display(bars: CandlestickData[], kind: 'local' | 'reference') {
      if (signal.aborted) return
      series?.setData(bars)
      lastCandleRef.current = kind === 'local' ? (bars.at(-1) ?? null) : null
      setSource(kind)
      const scale = chartRef.current?.timeScale()
      if (bars.length > 100)
        scale?.setVisibleLogicalRange({
          from: bars.length - 100,
          to: bars.length + 2,
        })
      else scale?.fitContent()
    }

    async function load() {
      if (sampleCandles) {
        display(sampleCandles(interval), 'local')
        return
      }
      // The API already converts historical fills to display prices.
      const { data } = await api.get<CandlestickData[]>('/klines', {
        params: { marketId: activeMarket.id, interval },
        signal,
      })
      if (signal.aborted) return
      if (data.length || hasTrade) {
        display(data, 'local')
        return
      }

      // Keep reference prices strictly separate from execution and account data.
      const symbol = activeMarket.slug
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
      if (signal.aborted) return
      if (!response.ok) {
        series?.setData([])
        setSource('empty')
        return
      }
      const rows: [number, string, string, string, string][] =
        await response.json()
      if (signal.aborted) return
      if (!rows.length) {
        series?.setData([])
        setSource('empty')
        return
      }
      display(
        rows.map(([time, open, high, low, close]) => ({
          time: (time / 1000) as Time,
          open: Number(open),
          high: Number(high),
          low: Number(low),
          close: Number(close),
        })),
        'reference'
      )
      refresh = window.setTimeout(reload, 60000)
    }

    function reload() {
      load().catch(() => {
        if (signal.aborted) return
        series?.setData([])
        setSource('error')
        refresh = window.setTimeout(reload, 60000)
      })
    }
    reload()
    return () => {
      controller.abort()
      window.clearTimeout(refresh)
    }
  }, [activeMarket, interval, sampleCandles, hasTrade])

  useEffect(() => {
    if (
      !seriesRef.current ||
      sampleCandles ||
      source !== 'local' ||
      !lastTrade ||
      lastTrade <= 0
    )
      return
    const price = fromScale(lastTrade)
    let intervalMs = 60 * 1000
    if (interval === '5m') intervalMs = 5 * 60 * 1000
    if (interval === '15m') intervalMs = 15 * 60 * 1000

    const currentBucketTime =
      (Math.floor(Date.now() / intervalMs) * intervalMs) / 1000

    if (!lastCandleRef.current) {
      // first candle for a new market with no history
      const newCandle = {
        time: currentBucketTime as Time,
        open: price,
        high: price,
        low: price,
        close: price,
      }
      seriesRef.current.update(newCandle)
      lastCandleRef.current = newCandle
      return
    }

    const last = lastCandleRef.current
    if (currentBucketTime > (last.time as number)) {
      // start a new candle bucket
      const newCandle = {
        time: currentBucketTime as Time,
        open: price, // new candle opens at current price
        high: price,
        low: price,
        close: price,
      }
      seriesRef.current.update(newCandle)
      lastCandleRef.current = newCandle
    } else {
      // stretch the existing candle
      const updatedCandle = {
        ...last,
        high: Math.max(last.high, price),
        low: Math.min(last.low, price),
        close: price,
      }
      seriesRef.current.update(updatedCandle)
      lastCandleRef.current = updatedCandle
    }
  }, [lastTrade, interval, source, sampleCandles])

  return (
    <div className="relative h-full w-full bg-zinc-950 flex flex-col border-r border-zinc-800">
      <div className="px-2 py-1.5 border-b border-zinc-800 flex items-center gap-2">
        <h2 className="text-sm font-semibold text-zinc-100">
          {activeMarket
            ? activeMarket.slug.replace('_PERP', '').replace('_', '/')
            : 'Loading...'}
        </h2>
        {activeMarket && (
          <div className="flex gap-0.5">
            {CHART_INTERVALS.map(inv => (
              <button
                key={inv}
                onClick={() => {
                  if (inv === interval) return
                  setSource('loading')
                  seriesRef.current?.setData([])
                  setIntervalVal(inv)
                }}
                className={`px-2 py-1 text-xs font-medium rounded transition-all ${
                  interval === inv
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {inv}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative flex-1 w-full">
        {source === 'reference' && (
          <span className="chart-source">Binance mark price · 1m refresh</span>
        )}
        {source !== 'local' && source !== 'reference' && (
          <div
            className="absolute inset-0 z-10 grid place-items-center text-zinc-400 bg-zinc-950/80"
            role="status"
          >
            {source === 'loading'
              ? 'Loading chart…'
              : source === 'empty'
                ? 'Waiting for the first trade'
                : 'Chart unavailable'}
          </div>
        )}
        <div
          ref={chartContainerRef}
          className="absolute inset-0 w-full h-full"
        />
      </div>
    </div>
  )
}
