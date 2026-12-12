import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'

interface Props {
  icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
  action: ReactNode
  busy?: boolean
}

export function AccountDialogContent({
  icon: Icon,
  title,
  description,
  children,
  action,
  busy,
}: Props) {
  return (
    <DialogContent className="terminal-dialog max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] max-w-[400px] gap-2.5 overflow-auto rounded-xl border-[#34343e] p-[26px] text-[#f4f4fa]">
      <Icon size={22} className="mb-2 text-lavender" />
      <DialogTitle className="font-[Arial] text-[27px] font-medium leading-[1.1] tracking-[-.045em]">
        {title}
      </DialogTitle>
      <DialogDescription>{description}</DialogDescription>
      {children}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <DialogClose asChild>
          <button disabled={busy} className="desk-action h-10">
            Cancel
          </button>
        </DialogClose>
        {action}
      </div>
    </DialogContent>
  )
}
