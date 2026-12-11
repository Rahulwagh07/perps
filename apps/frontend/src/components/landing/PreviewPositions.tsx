import { PositionsTable, type PositionRow } from '../trading/PositionsTable'
import { examples } from './examples'

const positions: PositionRow[] = examples.map(
  ({ activeMarket, price, size }, i) => {
    const entry = Number((price * (i % 2 ? 0.994 : 0.988)).toFixed(2))
    return {
      market: activeMarket.id + '/USDT',
      side: size > 0 ? 'long' : 'short',
      size: Math.abs(size) * entry,
      price,
      entry,
      pnl: (price - entry) * size,
    }
  }
)

export function PreviewPositions({ symbol }: { symbol: string }) {
  const index = positions.findIndex(row => row.market === symbol + '/USDT')
  const rows = [positions[index], positions[(index + 1) % positions.length]]

  return (
    <div className="preview-positions">
      <strong>Positions</strong>
      <PositionsTable rows={rows} preview />
    </div>
  )
}
