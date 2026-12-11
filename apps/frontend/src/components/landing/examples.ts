import { NUMBER_SCALE } from '@repo/types'
import type { Time } from 'lightweight-charts'
import type { Instrument } from '../trading/instrument'

// Fixed examples keep the public preview independent of account and socket state.
function sample(
  symbol: string,
  price: number,
  seed: number,
  size: number
): Instrument & { size: number; price: number } {
  const side = (direction: number): [string, string][] =>
    Array.from({ length: 15 }, (_, i) => [
      String(
        Math.round(
          (price + direction * (i + 1) * Math.max(0.01, price / 50000)) *
            NUMBER_SCALE
        )
      ),
      String(
        Math.round((1.2 + Math.sin(i * 15 + direction * seed)) * NUMBER_SCALE)
      ),
    ])
  return {
    size,
    price,
    activeMarket: { id: symbol, slug: symbol + '_USDT_PERP', imageUrl: '' },
    depth: {
      bids: side(-1),
      asks: side(1),
      lastTradedPrice: price * NUMBER_SCALE,
    },
    sampleCandles(interval) {
      const minutes = parseInt(interval)
      const value = (i: number) =>
        price *
        (1 +
          (0.016 * Math.sin(i / 10 + seed) +
            0.008 * Math.cos(i / 3) +
            0.006 * Math.sin(i * 37 + minutes) +
            i * 0.00062) *
            Math.sqrt(minutes / 15))
      const offset = value(0) - price
      return Array.from({ length: 92 }, (_, index) => {
        const i = index - 91
        const open = value(i - 1) - offset
        const close = value(i) - offset
        const wick = price * (0.002 + Math.sin(i * 7) * 0.001)
        return {
          time: (1767225600 + i * minutes * 60) as Time,
          open,
          close,
          high: Math.max(open, close) + wick,
          low: Math.min(open, close) - wick,
        }
      })
    },
  }
}

export const examples = [
  sample('BTC', 94582.36, 1, 0.025),
  sample('ETH', 3245.18, 3, -0.4),
  sample('SOL', 182.47, 5, 8),
  sample('BNB', 648.22, 6, -2),
  sample('AVAX', 32.89, 2, 40),
  sample('LINK', 21.17, 4, -60),
]
