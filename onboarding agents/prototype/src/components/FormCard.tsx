import type { ReactNode } from 'react'

type Props = {
  title: string
  children: ReactNode
  footer?: ReactNode
}

export function FormCard({ title, children, footer }: Props) {
  return (
    <div className="bg-white border-2 border-[#f6f7f8] rounded-lg overflow-hidden p-8 flex flex-col gap-8">
      <div className="pb-6 shadow-[0_1px_0_rgba(0,0,0,0.08)]">
        <h2 className="text-2xl font-semibold text-[#121212]">{title}</h2>
      </div>
      <div className="flex flex-col gap-8">
        {children}
      </div>
      {footer && (
        <div className="flex items-center justify-end gap-2.5">
          {footer}
        </div>
      )}
    </div>
  )
}
