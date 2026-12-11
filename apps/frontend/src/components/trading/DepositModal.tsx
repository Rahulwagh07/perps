import { useState, type ReactElement } from 'react'
import { Wallet, LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '../../lib/api'
import { useUserDataStore } from '../../store/userData'
import { MAX_DEPOSIT_AMOUNT } from '../../lib/constants'
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogClose,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'

export function DepositModal({ children }: { children: ReactElement }) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const setBalance = useUserDataStore(state => state.setBalance)
  const numAmount = Number(amount)
  const valid =
    Number.isInteger(numAmount) &&
    numAmount > 0 &&
    numAmount <= MAX_DEPOSIT_AMOUNT

  const handleDeposit = async () => {
    if (!valid || loading) return
    setLoading(true)
    try {
      const { data } = await api.post('/balance/deposit', {
        amount: numAmount,
      })
      setBalance(data.available)
      toast.success('Deposit successful', {
        description: `$${numAmount.toLocaleString()} has been added to your account`,
      })
      setAmount('')
      setOpen(false)
    } catch (error) {
      console.log('failed to add balance', error)
      toast.error('Deposit failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        if (loading) return
        setOpen(next)
        if (!next) setAmount('')
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="terminal-dialog">
        <Wallet size={22} className="dialog-icon" />
        <DialogTitle>Deposit funds</DialogTitle>
        <DialogDescription>Add USDT to your trading balance.</DialogDescription>
        <div className="deposit-field">
          <label htmlFor="deposit-amount">Amount</label>
          <div>
            <input
              id="deposit-amount"
              type="number"
              min="1"
              step="1"
              max={MAX_DEPOSIT_AMOUNT}
              placeholder="0"
              value={amount}
              disabled={loading}
              aria-invalid={!!amount && !valid}
              aria-describedby="deposit-hint"
              onChange={event => setAmount(event.target.value)}
            />
            <span>USDT</span>
          </div>
          <p id="deposit-hint" aria-live="polite">
            {amount && !valid
              ? 'Enter a whole number from 1 to '
              : 'Maximum deposit: '}
            {MAX_DEPOSIT_AMOUNT.toLocaleString()} USDT
          </p>
        </div>
        <div className="dialog-actions">
          <DialogClose asChild>
            <button disabled={loading} className="desk-action">
              Cancel
            </button>
          </DialogClose>
          <button
            id="deposit-submit-btn"
            onClick={handleDeposit}
            disabled={loading || !valid}
            className="desk-action primary"
          >
            {loading ? (
              <>
                <LoaderCircle className="animate-spin" size={15} /> Processing…
              </>
            ) : (
              'Deposit'
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
