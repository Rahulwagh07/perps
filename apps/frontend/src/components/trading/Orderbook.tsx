import { useInstrument } from './instrument'
import { formatPrice, formatQty } from '../../lib/utils'

function cumulative(rows: [string, string][]) {
  let total = 0
  return rows.map(([price, qty]) => {
    total += Number(qty)
    return { price, qty, total }
  })
}

export function Orderbook() {
  const { depth } = useInstrument()
  // Accumulate from the best quote before reversing asks for display.
  const asks = cumulative(depth.asks).reverse()
  const bids = cumulative(depth.bids)
  const maxTotal = Math.max(asks[0]?.total ?? 0, bids.at(-1)?.total ?? 0, 1)
  return (
    <div className="flex flex-col h-full bg-zinc-950 border-r border-zinc-800 text-xs font-mono">
      <div className="p-2.5 border-b border-zinc-800 font-sans font-semibold text-zinc-100">
        Order Book
      </div>
      <div className="flex justify-between px-2 py-2 text-xs text-zinc-500 font-sans">
        <span>Price</span>
        <span>Size</span>
        <span>Total</span>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Asks - rendered bottom up */}
        <div className="flex-1 flex flex-col justify-end overflow-hidden">
          {asks.map((ask, i) => (
            <div
              key={`ask-${i}`}
              className="relative flex justify-between px-2 py-0.5 hover:bg-zinc-900 group"
            >
              <div
                className="absolute left-0 top-0 bottom-0 bg-red-500/10 transition-all"
                style={{ width: `${(ask.total / maxTotal) * 100}%` }}
              />
              <span className="text-red-500 relative z-10">
                {formatPrice(ask.price)}
              </span>
              <span className="text-zinc-300 relative z-10">
                {formatQty(ask.qty)}
              </span>
              <span className="text-zinc-500 relative z-10">
                {formatQty(ask.total.toString())}
              </span>
            </div>
          ))}
        </div>

        {/* spread / mark price indicator */}
        <div className="py-2 px-2 border-y border-zinc-800 flex items-center gap-3 font-sans">
          <span className="text-emerald-500 font-medium text-sm">
            {bids.length > 0 ? formatPrice(bids[0].price) : '--'}
          </span>
          <span className="text-zinc-500 text-xs  decoration-zinc-600">
            {asks.length > 0 ? formatPrice(asks[asks.length - 1].price) : '--'}
          </span>
        </div>

        {/* Bids- rendered top down */}
        <div className="flex-1 overflow-hidden">
          {bids.map((bid, i) => (
            <div
              key={`bid-${i}`}
              className="relative flex justify-between px-2 py-0.5 hover:bg-zinc-900 group"
            >
              <div
                className="absolute left-0 top-0 bottom-0 bg-emerald-500/10 transition-all"
                style={{ width: `${(bid.total / maxTotal) * 100}%` }}
              />
              <span className="text-emerald-500 relative z-10">
                {formatPrice(bid.price)}
              </span>
              <span className="text-zinc-300 relative z-10">
                {formatQty(bid.qty)}
              </span>
              <span className="text-zinc-500 relative z-10">
                {formatQty(bid.total.toString())}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
