import { TerminalBar } from './TerminalBar'
import { useEffect } from 'react'
import { api } from '../../lib/api'
import { useAuthStore } from '../../store/auth'
import { useUserDataStore } from '../../store/userData'
import { useWebSocket } from '../../hooks/useWebSocket'
import { formatPrice } from '../../lib/utils'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Wallet, LogOut, Plus } from 'lucide-react'
import { DepositModal } from './DepositModal'

export function Header() {
  const { balance, setBalance } = useUserDataStore()
  const logout = useAuthStore(state => state.logout)

  const { userUpdateCount, status } = useWebSocket()

  useEffect(() => {
    let cancelled = false
    async function fetchBalance() {
      try {
        const { data } = await api.get('/balance')
        if (!cancelled) setBalance(data.available)
      } catch (err) {
        console.error('Failed to fetch balance', err)
      }
    }

    fetchBalance()
    return () => {
      cancelled = true
    }
  }, [setBalance, userUpdateCount])

  return (
    <TerminalBar>
      <div className="account-controls">
        <span className="connection" data-status={status}>
          {status}
        </span>
        <span className="wallet-balance" title="Available balance">
          <Wallet size={15} /> $<span>{formatPrice(balance)}</span>
        </span>
        <DepositModal>
          <button className="desk-action" id="deposit-btn">
            <Plus size={14} /> Deposit
          </button>
        </DepositModal>
        <Dialog>
          <DialogTrigger asChild>
            <button
              type="button"
              className="logout-trigger"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={16} />
            </button>
          </DialogTrigger>
          <DialogContent className="terminal-dialog">
            <LogOut size={22} className="dialog-icon" />
            <DialogTitle>Log out of Perps?</DialogTitle>
            <DialogDescription>
              Your open orders and positions will stay active.
            </DialogDescription>
            <div className="dialog-actions">
              <DialogClose asChild>
                <button className="desk-action">Cancel</button>
              </DialogClose>
              <button
                className="desk-action primary"
                onClick={() => {
                  useUserDataStore.setState(useUserDataStore.getInitialState())
                  logout()
                }}
              >
                Log out
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TerminalBar>
  )
}
