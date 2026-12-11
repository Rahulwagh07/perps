import { examples } from './examples'

const positions = examples.map(({ activeMarket, price, size }, i) => {
  const entry = Number((price * (i % 2 ? 0.994 : 0.988)).toFixed(2))
  return {
    symbol: activeMarket.id,
    size,
    price,
    entry,
    pnl: (price - entry) * size,
  }
})

export function PreviewPositions({ symbol }: { symbol: string }) {
  const index = positions.findIndex(row => row.symbol === symbol)
  const rows = [positions[index], positions[(index + 1) % positions.length]]

  return (
    <div className="preview-positions">
      <strong>Positions</strong>
      <table aria-label="Preview positions">
        <thead>
          <tr>
            <th>Market</th>
            <th>Side</th>
            <th>Size</th>
            <th>Entry</th>
            <th>Last price</th>
            <th>Unrealized PnL</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.symbol}>
              <td>{row.symbol}/USDT</td>
              <td
                className={row.size > 0 ? 'text-emerald-500' : 'text-red-500'}
              >
                {row.size > 0 ? 'Long' : 'Short'}
              </td>
              <td>{Math.abs(row.size)}</td>
              <td>{row.entry.toFixed(2)}</td>
              <td>{row.price.toFixed(2)}</td>
              <td
                className={row.pnl >= 0 ? 'text-emerald-500' : 'text-red-500'}
              >
                {row.pnl >= 0 ? '+' : ''}
                {row.pnl.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
