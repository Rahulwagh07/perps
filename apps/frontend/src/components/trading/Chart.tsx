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
  const [historyLoadedForMarket, setHistoryLoadedForMarket] = useState<
    string | null
  >(null)
  const [noData, setNoData] = useState(false)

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

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#eeeefa',
      downColor: '#777786',
      borderVisible: false,
      wickUpColor: '#eeeefa',
      wickDownColor: '#777786',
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
  // Fetch klines data from backend
  useEffect(() => {
    if (!seriesRef.current || !activeMarket) return
    if (sampleCandles) {
      seriesRef.current.setData(sampleCandles(interval))
      chartRef.current?.timeScale().fitContent()
      return
    }
    let stale = false
    const fetchKlines = async () => {
      try {
        const res = await api.get(
          `/klines?marketId=${activeMarket.id}&interval=${interval}`
        )
        const data = res.data
        if (stale || !Array.isArray(data)) return
        const formattedData = data.map(
          (d: {
            time: string | number
            open: number
            high: number
            low: number
            close: number
          }) => ({
            time: d.time as Time,
            open: fromScale(d.open),
            high: fromScale(d.high),
            low: fromScale(d.low),
            close: fromScale(d.close),
          })
        )
        seriesRef.current?.setData(formattedData)
        if (formattedData.length > 0) {
          lastCandleRef.current = formattedData[formattedData.length - 1]
          setNoData(false)
        } else {
          lastCandleRef.current = null
          setNoData(true)
        }
        setHistoryLoadedForMarket(activeMarket.id)

        setTimeout(() => {
          if (stale) return
          const timeScale = chartRef.current?.timeScale()
          if (timeScale && formattedData.length > 0) {
            const totalCandles = formattedData.length
            const VISIBLE_CANDLES = 100
            timeScale.setVisibleLogicalRange({
              from: totalCandles - VISIBLE_CANDLES,
              to: totalCandles + 5,
            })
          }
        }, 50)
      } catch (err) {
        console.log('Failed to fetch klines', err)
      }
    }

    fetchKlines()
    return () => {
      stale = true
    }
  }, [activeMarket, interval, sampleCandles])

  // real time live update for the current candle
  useEffect(() => {
    if (
      !seriesRef.current ||
      depth?.lastTradedPrice === undefined ||
      !activeMarket
    )
      return
    if (historyLoadedForMarket !== activeMarket.id) return

    const price = fromScale(depth.lastTradedPrice)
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
  }, [depth?.lastTradedPrice, interval, historyLoadedForMarket, activeMarket])

  return (
    <div className="relative h-full w-full bg-zinc-950 flex flex-col border-r border-zinc-800">
      <div className="px-2 py-1.5 border-b border-zinc-800 flex items-center gap-2">
        <h2 className="text-sm font-semibold text-zinc-100">
          {activeMarket
            ? activeMarket.slug.replace('_PERP', '').replace('_', '/')
            : 'Loading...'}
        </h2>
        {activeMarket && (
          <div className="flex bg-zinc-900 rounded-md p-0.5 border border-zinc-800">
            {CHART_INTERVALS.map(inv => (
              <button
                key={inv}
                onClick={() => setIntervalVal(inv)}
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
        {!activeMarket && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-zinc-950/80 text-zinc-500">
            No market selected
          </div>
        )}
        {activeMarket && noData && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-zinc-950/80 text-zinc-500">
            Data not available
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
