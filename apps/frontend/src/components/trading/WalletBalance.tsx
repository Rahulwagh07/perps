import { useEffect } from 'react'
import { Wallet } from 'lucide-react'
import { api } from '@/lib/api'
import { formatPrice } from '@/lib/utils'
import { useUserDataStore } from '@/store/userData'
import { useWsStore } from '@/store/wsStore'

export function WalletBalance() {
  const balance = useUserDataStore(state => state.balance)
  const setBalance = useUserDataStore(state => state.setBalance)
  const userUpdateCount = useWsStore(state => state.userUpdateCount)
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
    <span
      className="flex items-center font-plex-mono text-xs max-[401px]:text-[11px]"
      title="Available balance"
    >
      <Wallet size={15} className="mr-2 text-lavender max-[721px]:hidden" />$
      {formatPrice(balance)}
    </span>
  )
}
