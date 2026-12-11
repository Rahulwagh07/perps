import { Brand } from '../Brand'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { useAuthStore } from '../../store/auth'
import { useUserDataStore } from '../../store/userData'
import { useWebSocket } from '../../hooks/useWebSocket'
import { formatPrice } from '../../lib/utils'
import { Button } from '@/components/ui/button'
import { Wallet01Icon, Logout01Icon } from 'hugeicons-react'
import { DepositModal } from './DepositModal'

export function Header() {
  const { balance, setBalance } = useUserDataStore()
  const logout = useAuthStore(state => state.logout)
  const [depositOpen, setDepositOpen] = useState(false)

  const { userUpdateCount, status } = useWebSocket()

  useEffect(() => {
    async function fetchBalance() {
      try {
        const { data } = await api.get('/balance')
        setBalance(data.available)
      } catch (err) {
        console.error('Failed to fetch balance', err)
      }
    }

    fetchBalance()
  }, [setBalance, userUpdateCount])

  return (
    <>
      <header className="desk-header">
        <Brand />
        <span className="desk-title">Terminal</span>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex max-md:hidden items-center gap-2 text-sm bg-zinc-900 px-3 py-1.5 rounded-md border border-zinc-800">
            <div
              className={`w-2 h-2 rounded-full ${status === 'connected' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : status === 'connecting' ? 'bg-yellow-500 animate-pulse' : 'bg-red-500'}`}
            />
            <span className="text-zinc-400 text-xs font-medium capitalize">
              {status}
            </span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300 text-sm bg-zinc-900 px-3 py-1.5 rounded-md border border-zinc-800">
            <Wallet01Icon size={16} />
            <span>${formatPrice(balance)}</span>
          </div>
          <Button
            id="deposit-btn"
            onClick={() => setDepositOpen(true)}
            className="h-8 px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs"
          >
            Deposit
          </Button>
          <Button
            aria-label="Log out"
            variant="ghost"
            size="icon"
            onClick={logout}
            className="text-zinc-400 hover:text-zinc-100"
          >
            <Logout01Icon size={18} />
          </Button>
        </div>
      </header>
      <DepositModal open={depositOpen} onOpenChange={setDepositOpen} />
    </>
  )
}
