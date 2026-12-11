import { ArrowRight, ArrowUpRight, Calculator, ChevronDown } from 'lucide-react'
import { WaveField } from '../components/landing/WaveField'
import { Link } from 'react-router-dom'
import { PositionCalculator } from '../components/landing/PositionCalculator'

const stats = [
  { value: '1s', label: 'Mark price updates per market' },
  { value: '0.5%', label: 'Maintenance margin before liquidation' },
  { value: '5 min', label: 'Engine snapshot interval' },
  { value: '20%', label: 'Of trading fees sent to the insurance fund' },
]

const features = [
  {
    id: 'leverage',
    title: 'How leverage changes your risk.',
    body: 'Pick a side and a multiple, and the liquidation price is shown before you trade. Higher leverage moves that price closer to entry.',
    panel: [
      ['Long liquidation', 'entry × (1 − 1 / leverage) ÷ (1 − 0.5%)'],
      ['Short liquidation', 'entry × (1 + 1 / leverage) ÷ (1 + 0.5%)'],
      ['Margin', 'quantity × price ÷ leverage'],
    ],
  },
  {
    id: 'funding',
    title: 'No expiry. Funding keeps the price near the market.',
    body: 'A perpetual never settles on a date. Instead, funding moves money between longs and shorts, based on the gap between the mark price and the index price.',
    panel: [
      ['Funding rate', '(mark − index) ÷ index'],
      ['Settlement', 'every 1 hour'],
      ['Cap', '1% per settlement'],
    ],
  },
  {
    id: 'liquidation',
    title: 'Liquidation is automatic and priced by the mark.',
    body: 'Every mark update checks open positions. A position is liquidated when its equity falls to half a percent of its notional value or below. Any shortfall comes from the insurance fund first.',
    panel: [
      ['Trigger', 'equity + unrealized PnL ≤ 0.5% × notional'],
      ['Surplus', 'added to the insurance fund'],
      ['Deficit', 'insurance fund, then auto-deleveraging'],
    ],
  },
  {
    id: 'record',
    title: 'Every order is on record before it is matched.',
    body: 'An order is written to PostgreSQL and appended to orders:stream before the engine touches it. The engine saves its books, balances and positions every five minutes.',
    panel: [
      ['Stream', 'orders:stream'],
      ['Message', 'msgType=CREATE_ORDER'],
      ['Fields', 'orderId, userId, marketId, side, price, qty'],
    ],
  },
]

const services = [
  {
    name: 'frontend',
    owns: 'Trading UI: charts, order entry, positions',
    talks: 'Calls the REST API, listens on the WebSocket',
  },
  {
    name: 'backend',
    owns: 'REST API: auth, balances, orders, positions, klines',
    talks: 'Writes orders to PostgreSQL and orders:stream, waits for the engine',
  },
  {
    name: 'engine',
    owns: 'In-memory order books, funding, liquidations, ADL',
    talks: 'Reads orders:stream, writes fills:stream and funding:stream',
  },
  {
    name: 'poller',
    owns: 'Persists fills and funding; feeds Binance mark prices',
    talks: 'Reads fills and funding streams, writes PostgreSQL',
  },
  {
    name: 'ws',
    owns: 'Real-time depth and user updates',
    talks: 'Fans out Redis pub/sub channels to browsers',
  },
]

export function Landing() {
  return (
    <div className="landing">
      <nav className="nav wrap">
        <Link to="/" className="wordmark" aria-label="Perps home">
          <svg width="36" height="32" viewBox="0 0 36 32" fill="currentColor" aria-hidden>
            <path d="M0 28 12 4h8L8 28zm11 0L23 4h8L19 28zm11 0 9-18 4 8-5 10z" />
          </svg>
          Perps
        </Link>
        <div className="nav-links">
          <a href="#calculator">Calculator</a>
          <a href="#leverage">How it works</a>
          <a href="#architecture">Architecture</a>
        </div>
        <div className="nav-cta">
          <Link to="/login">Log in</Link>
          <Link to="/signup" className="btn btn-sm">Sign up <ArrowUpRight size={16} /></Link>
        </div>
      </nav>

      <header className="hero">
        <WaveField />
        <div className="hero-copy wrap">
          <p className="eyebrow badge">Perpetual futures</p>
          <h1>Trade without <em>expiry.</em></h1>
          <p className="hero-sub">
            Go long or short on crypto with real-time order matching,
            live market depth, and adjustable leverage.
          </p>
          <div className="hero-actions">
            <Link to="/perps" className="btn btn-light">Start trading <ArrowRight size={19} /></Link>
            <a href="#calculator" className="btn"><Calculator size={17} /> Position calculator</a>
          </div>
        </div>
        <a className="explore" href="#overview">Scroll to explore <ChevronDown size={17} /></a>
      </header>

      <section id="overview" className="stats wrap" aria-label="Key figures">
        {stats.map(s => (
          <div key={s.label} className="stat">
            <p className="stat-value">{s.value}</p>
            <p className="stat-label">{s.label}</p>
          </div>
        ))}
      </section>

      <section id="calculator" className="feature wrap">
        <div className="feature-text">
          <p className="eyebrow">Position calculator</p>
          <h2>Where would you be liquidated?</h2>
          <p>Choose a side, enter a price and adjust the leverage to see how far the market could move against you before liquidation. You can lose your entire margin.</p>
        </div>
        <PositionCalculator />
      </section>
      {features.map((f, i) => (
        <section
          key={f.id}
          id={f.id}
          className={`feature wrap${i % 2 === 1 ? ' feature-flip' : ''}`}
        >
          <div className="feature-text">
            <p className="eyebrow">{String(i + 1).padStart(2, '0')}</p>
            <h2>{f.title}</h2>
            <p>{f.body}</p>
          </div>
          <dl className="panel">
            {f.panel.map(([k, v]) => (
              <div key={k} className="panel-row">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <section id="architecture" className="arch wrap">
        <p className="eyebrow">Architecture</p>
        <h2 className="section-title">How orders reach the engine.</h2>
        <div className="arch-scroll">
          <table className="arch-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Owns</th>
                <th>Talks through</th>
              </tr>
            </thead>
            <tbody>
              {services.map(s => (
                <tr key={s.name}>
                  <td>{s.name}</td>
                  <td>{s.owns}</td>
                  <td>{s.talks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="close wrap">
        <h2>Open your first position.</h2>
        <div className="hero-actions">
          <Link to="/signup" className="btn btn-light">
            Create an account
          </Link>
          <Link to="/login" className="link-quiet">
            Log in
          </Link>
        </div>
      </section>

      <footer className="foot wrap">
        <span>Perpetual Exchange</span>
        <span>Bun · Turborepo · Redis Streams · PostgreSQL · Prisma</span>
        <p className="risk foot-risk">
          Trading perpetual futures is risky and not suitable for everyone.
          Figures on this page are examples, not offers or predictions.
        </p>
      </footer>
    </div>
  )
}
