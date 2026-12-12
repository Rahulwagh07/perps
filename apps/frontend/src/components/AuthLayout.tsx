import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { DEMO_PASSWORD, DEMO_USERNAME } from '../lib/constants'
import { PublicLayout } from './PublicLayout'

type AuthLayoutProps = {
  mode: 'login' | 'signup'
  loading: boolean
  onSubmit: (username: string, password: string) => Promise<void>
}

export function AuthLayout({ mode, loading, onSubmit }: AuthLayoutProps) {
  const login = mode === 'login'
  const [showPassword, setShowPassword] = useState(false)
  const action = login ? 'Log in' : 'Create account'
  const pending = login ? 'Logging in…' : 'Creating account…'

  return (
    <PublicLayout>
      <div className="auth-stage">
        <div className="auth-panel">
          <h1>{login ? <>Welcome <em>back.</em></> : <>Create <em>account.</em></>}</h1>
          <form onSubmit={event => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            void onSubmit(String(data.get('username')), String(data.get('password')))
          }}>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              autoComplete="username"
              defaultValue={login ? DEMO_USERNAME : ''}
              placeholder={login ? 'Enter your username' : 'Choose a username'}
              required
            />
            <label htmlFor="password">Password</label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={login ? 'current-password' : 'new-password'}
                defaultValue={login ? DEMO_PASSWORD : ''}
                placeholder={login ? 'Enter your password' : 'Choose a password'}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(value => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <button type="submit" className="btn btn-light" disabled={loading}>
              {loading ? pending : action}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>
          <p>
            {login ? 'New to Perps?' : 'Already have an account?'}{' '}
            <Link to={login ? '/signup' : '/login'}>
              {login ? 'Sign up' : 'Log in'}
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  )
}
