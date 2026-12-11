import { useState } from 'react'
import { calculateLiquidationPrice } from '../../lib/utils'

type Side = 'long' | 'short'

const fmt = (v: number) =>
  v.toLocaleString('en-US', { maximumFractionDigits: 2 })

export function PositionCalculator() {
  const [side, setSide] = useState<Side>('long')
  const [leverage, setLeverage] = useState(10)
  const [entry, setEntry] = useState(67432)

  const liquidation = calculateLiquidationPrice(
    side === 'long' ? 'buy' : 'sell',
    entry,
    leverage
  )
  const distance = (Math.abs(entry - liquidation) / entry) * 100

  return (
    <div className="calc">
      <div className="calc-head">
        <span className="calc-label">Position</span>
        <div className="calc-sides" role="group" aria-label="Side">
          {(['long', 'short'] as const).map(s => (
            <button
              key={s}
              type="button"
              className="calc-side"
              aria-pressed={side === s}
              data-side={s}
              onClick={() => setSide(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <label className="calc-field">
        <span className="calc-label">Entry price</span>
        <input
          type="number"
          inputMode="decimal"
          value={entry}
          min={1}
          onChange={e => {
            const next = parseFloat(e.target.value)
            if (Number.isFinite(next) && next > 0) setEntry(next)
          }}
          className="calc-input"
        />
      </label>

      <label className="calc-field">
        <span className="calc-label">
          Leverage <span className="calc-value">{leverage}x</span>
        </span>
        <input
          type="range"
          min={1}
          max={50}
          step={1}
          value={leverage}
          onChange={e => setLeverage(Number(e.target.value))}
          className="calc-range"
        />
      </label>

      <div className="calc-result">
        <div>
          <span className="calc-label">Liquidation price</span>
          <p className="calc-liq" data-side={side}>
            {fmt(liquidation)}
          </p>
        </div>
        <div>
          <span className="calc-label">Distance</span>
          <p className="calc-dist">{distance.toFixed(1)}%</p>
        </div>
      </div>

      <div className="calc-track" aria-hidden>
        <span
          className="calc-fill"
          style={{ width: `${Math.min(100, distance)}%` }}
        />
      </div>

      <p className="calc-note">
        Same formula as the trading screen, including the 0.5% maintenance
        margin. Trading fees and funding are not included.
      </p>
    </div>
  )
}
