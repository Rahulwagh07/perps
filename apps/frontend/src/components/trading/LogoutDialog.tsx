import { LogOut } from 'lucide-react'
import { Dialog, DialogTrigger } from '@/components/ui/dialog'
import { useAuthStore } from '@/store/auth'
import { useUserDataStore } from '@/store/userData'
import { AccountDialogContent } from './AccountDialogContent'

export function LogoutDialog() {
  const logout = useAuthStore(state => state.logout)
  function confirmLogout() {
    useUserDataStore.setState(useUserDataStore.getInitialState())
    logout()
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="desk-action size-8 px-0 text-[#c4c3d0]"
          aria-label="Log out"
          title="Log out"
        >
          <LogOut size={16} />
        </button>
      </DialogTrigger>
      <AccountDialogContent
        icon={LogOut}
        title="Log out of Perps?"
        description="Your open orders and positions will stay active."
        action={
          <button className="desk-action primary h-10" onClick={confirmLogout}>
            Log out
          </button>
        }
      />
    </Dialog>
  )
}
