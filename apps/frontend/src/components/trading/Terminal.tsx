import { useState } from 'react'
import { Search } from 'lucide-react'
import type { Market } from '../../store/market'
import { InstrumentContext, type Instrument } from './instrument'
import { Chart } from './Chart'
import { Orderbook } from './Orderbook'
import { OrderEntry } from './OrderEntry'
import { UserPanel } from './UserPanel'
import './terminal.css'

type Props = {
  instrument: Instrument
  markets: Market[]
  select: (market: Market) => void
}

export function Terminal({ instrument, markets, select }: Props) {
  const [search, setSearch] = useState('')
  const [panel, setPanel] = useState('Chart')
  const { activeMarket, sampleCandles } = instrument
  const matches = markets.filter(m =>
    m.slug.toLowerCase().includes(search.toLowerCase().trim())
  )

  return (
    <InstrumentContext.Provider value={instrument}>
      <div className="desk" data-view={panel}>
        <aside className="markets pane">
          <label>
            <Search size={14} />
            <input
              type="search"
              aria-label="Find markets"
              placeholder="Find markets"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </label>
          <div className="symbols">
            {matches.map(m => (
              <button
                key={m.id}
                aria-pressed={activeMarket.id === m.id}
                onClick={() => select(m)}
              >
                <span>{m.slug.split('_')[0]}</span>
                <small>{m.slug.split('_').slice(1).join(' ')}</small>
              </button>
            ))}
            {!matches.length && <p>No matches</p>}
          </div>
        </aside>
        <div className="desk-tabs">
          {['Chart', 'Order book', 'Trade', 'Account'].map(name => (
            <button
              key={name}
              aria-pressed={panel === name}
              onClick={() => setPanel(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <section className="pane plot">
          <Chart key={activeMarket.id} />
        </section>
        <section className="pane ladder">
          <Orderbook />
        </section>
        <section className="pane execution">
          <OrderEntry key={activeMarket.id} />
        </section>
        <section className="pane activity">
          {sampleCandles ? (
            <div className="sample-account">
              <strong>Positions</strong>
              <p>Sample data · Orders are disabled in this preview.</p>
            </div>
          ) : (
            <UserPanel />
          )}
        </section>
      </div>
    </InstrumentContext.Provider>
  )
}
