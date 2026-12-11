import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PublicLayout } from '../components/PublicLayout'

export function Landing() {
  return (
    <PublicLayout
      actions={
        <div className="nav-cta">
          <Link to="/login">Log in</Link>
          <Link to="/signup" className="btn btn-sm">
            Sign up <ArrowUpRight size={16} />
          </Link>
        </div>
      }
    >
      <div className="hero-copy wrap">
        <p className="eyebrow badge">Perpetual futures</p>
        <h1>Trade without <em>expiry.</em></h1>
        <p className="hero-sub">
          Go long or short on crypto with real-time order matching,
          live market depth, and adjustable leverage.
        </p>
        <div className="hero-actions">
          <Link to="/perps" className="btn btn-light">
            Start trading <ArrowRight size={19} />
          </Link>
        </div>
      </div>
    </PublicLayout>
  )
}
