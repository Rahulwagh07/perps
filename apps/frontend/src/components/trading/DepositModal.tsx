import { useState, type ReactElement } from 'react'
import { Wallet, LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '../../lib/api'
import { useUserDataStore } from '../../store/userData'
import { MAX_DEPOSIT_AMOUNT } from '../../lib/constants'
import { Dialog, DialogTrigger } from '@/components/ui/dialog'
import { AccountDialogContent } from './AccountDialogContent'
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
      <AccountDialogContent
        icon={Wallet}
        title="Deposit funds"
        description="Add USDT to your trading balance."
        busy={loading}
        action={
          <button
            id="deposit-submit-btn"
            onClick={handleDeposit}
            disabled={loading || !valid}
            className="desk-action primary h-10"
          >
            {loading ? (
              <>
                <LoaderCircle className="animate-spin" size={15} /> Processing…
              </>
            ) : (
              'Deposit'
            )}
          </button>
        }
      >
        <div className="mt-3 text-xs text-[#aeadba]">
          <label
            className="font-plex-mono text-[11px] font-medium uppercase tracking-[.04em] text-[#ceccd6]"
            htmlFor="deposit-amount"
          >
            Amount
          </label>
          <div className="my-1.5 flex items-center gap-2.5 rounded-[5px] border border-[#36363f] bg-[#0c0c0e] px-3 py-2.5 focus-within:border-lavender">
            <input
              id="deposit-amount"
              className="min-w-0 flex-1 bg-transparent font-plex-mono text-xl text-[#f4f4fa] outline-none"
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
          <p
            id="deposit-hint"
            className={amount && !valid ? 'text-[#ed7594]' : undefined}
            aria-live="polite"
          >
            {amount && !valid
              ? 'Enter a whole number from 1 to '
              : 'Maximum deposit: '}
            {MAX_DEPOSIT_AMOUNT.toLocaleString()} USDT
          </p>
        </div>
      </AccountDialogContent>
    </Dialog>
  )
}
