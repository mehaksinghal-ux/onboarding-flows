import { useState } from 'react'
import { Button, InputField, Checkbox, Divider } from '../tarmac'
import { FormCard } from '../components/FormCard'
import type { FormData } from '../App'

type Props = { data: FormData; update: (u: Partial<FormData>) => void; onBack: () => void }

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-[#e6e6e6] rounded-md p-4 flex flex-col gap-2">
      <h4 className="text-xs font-semibold text-[#666] uppercase tracking-wide">{title}</h4>
      {children}
    </div>
  )
}

function Row({ label, value, verified }: { label: string; value: string; verified?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-[#737373]">{label}</span>
      <span className="font-medium text-[#2b2b2b] flex items-center gap-1.5">
        {value || '—'}
        {verified && <span className="text-[#1ba86e]">✓</span>}
      </span>
    </div>
  )
}

export function BankReviewStep({ data, update, onBack }: Props) {
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [showReview, setShowReview] = useState(false)

  const simulateIfscLookup = (ifsc: string) => {
    update({ ifscCode: ifsc.toUpperCase() })
    if (ifsc.length === 11) {
      setTimeout(() => update({ bankName: 'State Bank of India', bankBranch: 'Sector 18, Noida' }), 400)
    } else {
      update({ bankName: '', bankBranch: '' })
    }
  }

  const accountsMatch = data.accountNumber && data.reenterAccountNumber && data.accountNumber === data.reenterAccountNumber
  const accountsMismatch = data.reenterAccountNumber.length > 0 && data.accountNumber !== data.reenterAccountNumber
  const bankComplete = data.accountHolderName && accountsMatch && data.ifscCode.length === 11

  if (submitted) {
    return (
      <div className="bg-white border border-[#e3e3e5] rounded-lg p-8 flex flex-col items-center gap-6 text-center">
        <div className="w-16 h-16 rounded-full bg-[#1ba86e]/10 flex items-center justify-center">
          <svg className="w-8 h-8 text-[#1ba86e]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-[#121212]">Onboarding Complete</h2>
        <p className="text-sm text-[#3b3b3b]">
          Thank you, <span className="font-bold">{data.fullName}</span>. Your onboarding has been submitted successfully.
        </p>
        <div className="bg-[#f6f7f8] rounded-md p-4 text-sm text-[#3b3b3b] w-full max-w-sm text-left">
          <p className="font-medium mb-2">What happens next:</p>
          <ul className="list-disc list-inside text-[#737373] space-y-1">
            <li>Bank verification via penny drop — runs in background</li>
            <li>HR team will review your details</li>
            <li>You'll receive your employee ID via SMS/email</li>
          </ul>
        </div>
      </div>
    )
  }

  if (showReview) {
    const qualLabel = { below_10th: 'Below 10th', '10th': '10th Pass', '12th': '12th Pass', diploma: 'Diploma', graduate: 'Graduate', post_graduate: 'Post Graduate' }[data.highestQualification] || data.highestQualification
    const expLabel = { '0-1': '0-1 years', '1-3': '1-3 years', '3-5': '3-5 years', '5-10': '5-10 years', '10+': '10+ years' }[data.totalExperience] || data.totalExperience

    return (
      <div className="bg-white border-2 border-[#f6f7f8] rounded-lg overflow-hidden p-8 flex flex-col gap-6">
        <div className="pb-4 shadow-[0_1px_0_rgba(0,0,0,0.08)]">
          <h2 className="text-2xl font-semibold text-[#121212]">Review & Submit</h2>
        </div>

        <div className="flex flex-col gap-4">
          <Section title="Identity">
            <Row label="Full Name" value={data.fullName} verified={data.aadhaarVerified} />
            <Row label="Phone" value={`+91 ${data.phoneNumber}`} />
            <Row label="Email" value={data.emailId} />
            <Row label="Aadhaar" value={`XXXX XXXX ${data.aadhaarNumber.slice(-4)}`} verified />
            <Row label="PAN" value={data.panNumber} verified={data.panVerified} />
            <Row label="DOB" value={data.dob} />
            <Row label="Gender" value={data.gender} />
            <Row label="Father's Name" value={data.fatherName} />
          </Section>

          <Section title="Address">
            <Row label="Current" value={`${data.currentAddress}, ${data.city}, ${data.state} - ${data.pincode}`} />
            <Row label="Permanent" value={data.permanentSameAsCurrent ? 'Same as current' : `${data.permanentAddress}, ${data.permanentCity}, ${data.permanentState} - ${data.permanentPincode}`} />
          </Section>

          <Section title="Work Experience">
            <Row label="Last Company" value={data.lastCompanyName} />
            <Row label="Role" value={data.previousRole} />
            <Row label="Experience" value={expLabel} />
            <Row label="Duration" value={`${data.durationStart} to ${data.durationEnd}`} />
          </Section>

          <Section title="Education & Emergency">
            <Row label="Qualification" value={qualLabel} />
            <Row label="Field of Study" value={data.fieldOfStudy} />
            <Row label="Institution" value={data.institutionName} />
            <Row label="Emergency Contact" value={`${data.emergencyContactName} (+91 ${data.emergencyContactNumber})`} />
          </Section>

          <Section title="Bank Details">
            <Row label="Account Holder" value={data.accountHolderName} />
            <Row label="Account Number" value={`XXXXXXXX${data.accountNumber.slice(-4)}`} />
            <Row label="IFSC" value={data.ifscCode} />
            <Row label="Bank" value={data.bankName ? `${data.bankName}, ${data.bankBranch}` : '—'} />
            <Row label="Penny Drop" value="⏳ Will run after submission" />
          </Section>
        </div>

        <Divider dividerType="line" size="0.5" />

        <Checkbox tarmacVariant="standard" tarmacStyle="box" size="sm" checked={consent} onChange={c => setConsent(c)}>
          I confirm all details are correct and consent to proceed with onboarding
        </Checkbox>

        <div className="flex items-center justify-end gap-2.5">
          <Button variant="black" buttonStyle="secondary" size="md" text="Edit Details" onClick={() => setShowReview(false)} />
          <Button variant="black" buttonStyle="primary" size="md" text="Submit Onboarding" isDisabled={!consent} onClick={() => consent && setSubmitted(true)} />
        </div>
      </div>
    )
  }

  return (
    <FormCard
      title="Bank Details"
      footer={
        <>
          <Button variant="black" buttonStyle="secondary" size="md" text="Back" onClick={onBack} />
          <Button variant="black" buttonStyle="primary" size="md" text="Review & Submit" isDisabled={!bankComplete} onClick={bankComplete ? () => setShowReview(true) : undefined} />
        </>
      }
    >
      <div className="grid grid-cols-2 gap-x-6 gap-y-6">
        <InputField
          label="Account Holder Name"
          isMandatory
          placeholder="Name as per bank records"
          value={data.accountHolderName}
          onChange={e => update({ accountHolderName: e.target.value })}
          helperTextBottom={data.aadhaarVerified ? '⚡ Pre-filled from Aadhaar name — edit if different' : undefined}
          inputSize="md"
        />
        <div /> {/* spacer */}
        <InputField
          label="Account Number"
          isMandatory
          placeholder="Enter bank account number"
          value={data.accountNumber}
          onChange={e => update({ accountNumber: e.target.value.replace(/\D/g, '') })}
          inputSize="md"
        />
        <InputField
          label="Re-enter Account Number"
          isMandatory
          placeholder="Confirm account number"
          value={data.reenterAccountNumber}
          onChange={e => update({ reenterAccountNumber: e.target.value.replace(/\D/g, '') })}
          inputType={accountsMismatch ? 'error' : 'regular'}
          subtext={accountsMismatch ? 'Account numbers do not match' : accountsMatch ? '✓ Numbers match' : undefined}
          inputSize="md"
        />
        <InputField
          label="IFSC Code"
          isMandatory
          placeholder="e.g., SBIN0001234"
          value={data.ifscCode}
          onChange={e => simulateIfscLookup(e.target.value.slice(0, 11))}
          helperTextBottom="Bank name & branch auto-filled from IFSC"
          inputSize="md"
        />
      </div>

      {data.bankName && (
        <div className="bg-[#f6f7f8] rounded-md p-4 flex flex-col gap-1">
          <span className="text-xs font-medium text-[#1ba86e]">⚡ Auto-filled from IFSC</span>
          <div className="text-sm"><span className="text-[#737373]">Bank:</span> <span className="font-medium text-[#2b2b2b]">{data.bankName}</span></div>
          <div className="text-sm"><span className="text-[#737373]">Branch:</span> <span className="font-medium text-[#2b2b2b]">{data.bankBranch}</span></div>
        </div>
      )}

      {bankComplete && (
        <div className="flex items-center gap-2 text-sm text-[#737373]">
          <span className="w-4 h-4 border-2 border-[#737373] border-t-transparent rounded-full animate-spin" />
          Bank verification via penny drop will run after submission (async)
        </div>
      )}
    </FormCard>
  )
}
