import type { ReactNode } from 'react'
import { Stepper } from '../tarmac'
import { SideNav } from './SideNav'
import { Header } from './Header'

type Props = { steps: { id: string; label: string }[]; currentStep: number; children: ReactNode }

export function AppLayout({ steps, currentStep, children }: Props) {
  const stepperSteps = steps.map((s, i) => ({
    title: s.label,
    status: (i < currentStep ? 'completed' : i === currentStep ? 'active' : 'default') as 'completed' | 'active' | 'default',
  }))

  return (
    <div className="flex h-screen bg-white">
      <SideNav />
      <div className="flex flex-col flex-1 min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto bg-[#f6f7f8]">
          <div className="flex flex-col items-center pt-8 pb-4 px-4 min-h-full gap-10">
            <Stepper steps={stepperSteps} orientation="horizontal" size="md" iconStyle="black" className="w-[753px] max-w-full px-8" />
            <div className="w-[760px] max-w-full">{children}</div>
          </div>
        </main>
      </div>
    </div>
  )
}
