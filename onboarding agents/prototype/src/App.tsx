import { useState } from 'react'
import { ThemeProvider } from './tarmac'
import { AppLayout } from './components/AppLayout'
import { IdentityStep } from './steps/IdentityStep'
import { AddressStep } from './steps/AddressStep'
import { WorkExperienceStep } from './steps/WorkExperienceStep'
import { EducationEmergencyStep } from './steps/EducationEmergencyStep'
import { BankReviewStep } from './steps/BankReviewStep'

export type FormData = {
  // Identity
  phoneNumber: string; emailId: string
  aadhaarNumber: string; aadhaarVerified: boolean
  panNumber: string; panVerified: boolean
  fullName: string; dob: string; gender: string; fatherName: string
  // Address
  currentAddress: string; pincode: string; city: string; state: string
  permanentSameAsCurrent: boolean
  permanentAddress: string; permanentPincode: string; permanentCity: string; permanentState: string
  // Work
  lastCompanyName: string; totalExperience: string; previousRole: string
  durationStart: string; durationEnd: string
  // Education & Emergency
  highestQualification: string; fieldOfStudy: string; institutionName: string
  emergencyContactName: string; emergencyContactNumber: string
  // Bank
  accountHolderName: string; accountNumber: string; reenterAccountNumber: string
  ifscCode: string; bankName: string; bankBranch: string
}

const initial: FormData = {
  phoneNumber: '', emailId: '',
  aadhaarNumber: '', aadhaarVerified: false, panNumber: '', panVerified: false,
  fullName: '', dob: '', gender: '', fatherName: '',
  currentAddress: '', pincode: '', city: '', state: '',
  permanentSameAsCurrent: false,
  permanentAddress: '', permanentPincode: '', permanentCity: '', permanentState: '',
  lastCompanyName: '', totalExperience: '', previousRole: '',
  durationStart: '', durationEnd: '',
  highestQualification: '', fieldOfStudy: '', institutionName: '',
  emergencyContactName: '', emergencyContactNumber: '',
  accountHolderName: '', accountNumber: '', reenterAccountNumber: '',
  ifscCode: '', bankName: '', bankBranch: '',
}

const STEPS = [
  { id: 'identity', label: 'Identity' },
  { id: 'address', label: 'Address' },
  { id: 'work', label: 'Work' },
  { id: 'education', label: 'Education' },
  { id: 'bank', label: 'Bank' },
]

export default function App() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>(initial)
  const update = (u: Partial<FormData>) => setForm(p => ({ ...p, ...u }))
  const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1))
  const back = () => setStep(s => Math.max(s - 1, 0))

  const screens = [
    <IdentityStep key="id" data={form} update={update} onNext={next} />,
    <AddressStep key="addr" data={form} update={update} onNext={next} onBack={back} />,
    <WorkExperienceStep key="work" data={form} update={update} onNext={next} onBack={back} />,
    <EducationEmergencyStep key="edu" data={form} update={update} onNext={next} onBack={back} />,
    <BankReviewStep key="bank" data={form} update={update} onBack={back} />,
  ]

  return (
    <ThemeProvider initialSource="./tarmac-theme.json" activeTheme="tarmac-theme">
      <AppLayout steps={STEPS} currentStep={step}>
        {screens[step]}
      </AppLayout>
    </ThemeProvider>
  )
}
