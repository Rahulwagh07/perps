import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Market } from '../store/market'
import { Header } from '../components/trading/Header'
import { Terminal } from '../components/trading/Terminal'
import { TradeSkeleton } from '../components/trading/TradeSkeleton'
import { useMarketStore } from '../store/market'
import { useWebSocket } from '../hooks/useWebSocket'

export function Trade() {
  const { markets, activeMarket, setMarkets, setActiveMarket } =
    useMarketStore()
  const { depth } = useWebSocket()

  const [message, setMessage] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    api
      .get<Market[]>('/markets', { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return
        if (!data.length) {
          setMessage('No markets available.')
          return
        }
        const current = useMarketStore.getState().activeMarket
        setMarkets(data)
        setActiveMarket(
          data.find(m => m.id === current?.id) ??
            data.find(m => m.slug === 'SOL_USDT_PERP') ??
            data[0]
        )
      })
      .catch(() => {
        if (!controller.signal.aborted) setMessage('Could not load markets.')
      })
    return () => controller.abort()
  }, [attempt, setMarkets, setActiveMarket])

  return (
    <div className="exchange">
      <Header />
      {message ? (
        <div className="m-auto text-center">
          <p role="status">{message}</p>
          <button
            className="mt-4 rounded bg-zinc-800 px-4 py-2"
            onClick={() => {
              setMessage('')
              setAttempt(n => n + 1)
            }}
          >
            Retry
          </button>
        </div>
      ) : activeMarket ? (
        <Terminal
          markets={markets}
          select={setActiveMarket}
          instrument={{ activeMarket, depth }}
        />
      ) : (
        <TradeSkeleton />
      )}
    </div>
  )
}
