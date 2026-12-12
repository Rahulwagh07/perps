export interface PositionRow {
  market: string
  side: 'long' | 'short'
  size: number
  entry: number
  price?: number
  pnl: number
  liquidation?: number
  collateral?: number
}

export function PositionsTable({
  rows,
  preview = false,
}: {
  rows: PositionRow[]
  preview?: boolean
}) {
  return (
    <table
      className="positions-table"
      aria-label={preview ? 'Preview positions' : 'Positions'}
    >
      <thead>
        <tr>
          <th>Market</th>
          <th>Side</th>
          <th>Size</th>
          <th>Entry</th>
          <th>{preview ? 'Last price' : 'Mark price'}</th>
          <th>Unrealized PnL</th>
          {!preview && (
            <>
              <th>Liq. price</th>
              <th>Collateral</th>
            </>
          )}
        </tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.market}>
            <td>{row.market}</td>
            <td
              className={
                row.side === 'long' ? 'text-emerald-500' : 'text-red-500'
              }
            >
              {row.side === 'long' ? 'Long' : 'Short'}
              {!!row.collateral && (
                <span className="ml-1 text-zinc-400">
                  {(row.size / row.collateral).toFixed(2)}x
                </span>
              )}
            </td>
            <td>${row.size.toFixed(2)}</td>
            <td>{row.entry.toFixed(2)}</td>
            <td>{row.price?.toFixed(2) ?? '—'}</td>
            <td className={row.pnl >= 0 ? 'text-emerald-500' : 'text-red-500'}>
              {row.pnl >= 0 ? '+' : ''}
              {row.pnl.toFixed(2)}
            </td>
            {!preview && (
              <>
                <td>{row.liquidation?.toFixed(2)}</td>
                <td>${row.collateral?.toFixed(2)}</td>
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
