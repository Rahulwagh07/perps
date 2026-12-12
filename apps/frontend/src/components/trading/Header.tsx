import { Plus } from 'lucide-react'
import { useWsStore } from '@/store/wsStore'
import { TerminalBar } from './TerminalBar'
import { WalletBalance } from './WalletBalance'
import { DepositModal } from './DepositModal'
import { LogoutDialog } from './LogoutDialog'

const statusColors = {
  connected: 'bg-[#49cfbb]',
  connecting: 'bg-[#edb95e]',
  disconnected: 'bg-[#ed7594]',
}

function ConnectionStatus() {
  const status = useWsStore(state => state.status)
  return (
    <span className="mr-2.5 flex items-center gap-[7px] font-plex-mono text-[10px] font-medium uppercase tracking-[.04em] text-[#b5b4bf] max-[721px]:hidden">
      <span className={'size-1.5 rounded-full ' + statusColors[status]} />
      {status}
    </span>
  )
}

export function Header() {
  return (
    <TerminalBar>
      <div className="ml-auto flex items-center gap-2.5 max-[721px]:gap-1.5">
        <ConnectionStatus />
        <WalletBalance />
        <DepositModal>
          <button
            className="desk-action primary h-8 max-[721px]:px-2"
            id="deposit-btn"
          >
            <Plus size={14} /> Deposit
          </button>
        </DepositModal>
        <LogoutDialog />
      </div>
    </TerminalBar>
  )
}
