import { useState } from 'react'
import { ArrowUpRight, Plus, ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { PublicLayout } from '../components/PublicLayout'
import { Terminal } from '../components/trading/Terminal'
import { examples } from '../components/landing/examples'

const questions = [
  [
    'Can I try the terminal without an account?',
    'Yes. The preview uses sample prices. Switch contracts, change the chart interval or edit the order ticket. The preview cannot send orders.',
  ],
  [
    'What can I see before placing an order?',
    'The ticket shows the estimated entry price, liquidation price and fees. For market orders, you can also set a slippage limit.',
  ],
  [
    'Where can I track an order?',
    'Open Orders lists orders waiting to fill. Check History for filled or cancelled orders, and Positions for your exposure and unrealized profit or loss.',
  ],
  [
    'How do I start?',
    'Create a username and password, then log in. Choose a contract in the market list to load its chart and order book.',
  ],
]

export function Landing() {
  const [instrument, setInstrument] = useState(examples[0])
  return (
    <PublicLayout
      actions={
        <div className="nav-cta">
          <a href="#terminal">Terminal</a>
          <a href="#faq">FAQ</a>
          <Link to="/login">Log in</Link>
          <Link to="/signup" className="btn btn-sm">
            Sign up <ArrowUpRight size={15} />
          </Link>
        </div>
      }
      below={
        <>
          <section className="product" id="terminal">
            <div className="section-intro">
              <div>
                <p className="eyebrow">01 / Terminal preview</p>
                <h2>Inside the terminal.</h2>
              </div>
              <p>
                Pick a contract, inspect the depth, and try the order ticket
                using sample prices.
              </p>
            </div>
            <div className="preview">
              <div className="preview-bar">
                <Brand />
                <span>Sample data</span>
              </div>
              <Terminal
                instrument={instrument}
                markets={examples.map(item => item.activeMarket)}
                select={market =>
                  setInstrument(
                    examples.find(item => item.activeMarket.id === market.id)!
                  )
                }
              />
            </div>
          </section>
          <section className="questions" id="faq">
            <div>
              <p className="eyebrow">02 / FAQ</p>
              <h2>Common questions.</h2>
            </div>
            <div>
              {questions.map(([title, text]) => (
                <details key={title}>
                  <summary>
                    {title}
                    <Plus size={18} />
                  </summary>
                  <p>{text}</p>
                </details>
              ))}
            </div>
          </section>
          <footer>
            <Brand />
            <p>
              Leveraged trading carries a risk of losing your entire margin.
            </p>
            <a href="#top">
              Back to top <ArrowUp size={14} />
            </a>
          </footer>
        </>
      }
    >
      <div className="hero-copy">
        <p className="eyebrow">Perpetual futures</p>
        <h1>
          Trade without
          <br />
          expiry.
        </h1>
        <div className="hero-actions">
          <Link to="/perps" className="btn btn-light">
            Launch terminal <ArrowUpRight size={17} />
          </Link>
          <a href="#terminal">Try preview</a>
        </div>
      </div>
    </PublicLayout>
  )
}
