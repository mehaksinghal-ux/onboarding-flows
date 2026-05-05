import { useState } from 'react'
import { Button, InputField, Radio, Divider } from '../tarmac'
import { FormCard } from '../components/FormCard'
import type { FormData } from '../App'

type Props = { data: FormData; update: (u: Partial<FormData>) => void; onNext: () => void }

export function IdentityStep({ data, update, onNext }: Props) {
  const [aadhaarOtpSent, setAadhaarOtpSent] = useState(false)
  const [aadhaarOtp, setAadhaarOtp] = useState('')
  const [verifyingAadhaar, setVerifyingAadhaar] = useState(false)

  const sendAadhaarOtp = () => {
    if (data.aadhaarNumber.length !== 12) return
    setAadhaarOtpSent(true)
  }

  const verifyAadhaar = () => {
    if (aadhaarOtp.length !== 6) return
    setVerifyingAadhaar(true)
    setTimeout(() => {
      update({
        aadhaarVerified: true,
        fullName: 'Rajesh Kumar',
        dob: '1992-03-15',
        gender: 'Male',
        fatherName: 'Ramesh Kumar',
        currentAddress: '123, Sector 5, Noida',
      })
      setVerifyingAadhaar(false)
    }, 1500)
  }

  const verifyPan = () => {
    if (data.panNumber.length !== 10) return
    update({ panVerified: true })
  }

  const canContinue = data.aadhaarVerified && data.panVerified && data.phoneNumber.length === 10

  return (
    <FormCard
      title="Identity & Personal Details"
      footer={
        <Button variant="black" buttonStyle="primary" size="md" text="Continue" isDisabled={!canContinue} onClick={canContinue ? onNext : undefined} />
      }
    >
      {/* Phone & Email */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-6">
        <InputField
          label="Phone Number"
          isMandatory
          placeholder="Enter 10-digit number"
          styleVariant="addonLeft"
          addonText="+91"
          value={data.phoneNumber}
          onChange={e => update({ phoneNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })}
          inputSize="md"
        />
        <InputField
          label="Email ID"
          placeholder="Enter your email (optional)"
          value={data.emailId}
          onChange={e => update({ emailId: e.target.value })}
          inputSize="md"
        />
      </div>

      <Divider dividerType="line" size="0.5" />

      {/* Aadhaar Verification */}
      <div className="flex flex-col gap-4">
        <InputField
          label="Aadhaar Number"
          isMandatory
          placeholder="Enter your 12-digit Aadhaar number"
          value={data.aadhaarNumber}
          onChange={e => update({ aadhaarNumber: e.target.value.replace(/\D/g, '').slice(0, 12) })}
          helperTextBottom="Your details will be auto-filled from Aadhaar via DigiLocker"
          isDisabled={data.aadhaarVerified}
          inputSize="md"
        />

        {!data.aadhaarVerified && !aadhaarOtpSent && (
          <Button variant="black" buttonStyle="primary" size="md" text="Verify with DigiLocker" isDisabled={data.aadhaarNumber.length !== 12} onClick={sendAadhaarOtp} className="self-start" />
        )}

        {aadhaarOtpSent && !data.aadhaarVerified && (
          <div className="flex flex-col gap-3">
            <InputField
              label="Aadhaar OTP"
              isMandatory
              placeholder="Enter 6-digit OTP sent to Aadhaar-linked mobile"
              value={aadhaarOtp}
              onChange={e => setAadhaarOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              helperTextBottom="Code expires in 10 minutes"
              inputSize="md"
            />
            <div className="flex items-center gap-3">
              <Button variant="black" buttonStyle="primary" size="md" text={verifyingAadhaar ? 'Verifying...' : 'Verify OTP'} isLoading={verifyingAadhaar} isDisabled={aadhaarOtp.length !== 6 || verifyingAadhaar} onClick={verifyAadhaar} />
              <Button variant="black" buttonStyle="tertiary" size="sm" text="Resend OTP" onClick={() => {}} />
            </div>
          </div>
        )}

        {data.aadhaarVerified && (
          <div className="flex items-center gap-2 text-sm font-medium text-[#1ba86e]">✅ Aadhaar verified via DigiLocker</div>
        )}
      </div>

      {/* Auto-filled fields from Aadhaar */}
      {data.aadhaarVerified && (
        <>
          <div className="bg-[#f6f7f8] rounded-md p-4 mb-2">
            <span className="text-xs font-medium text-[#1ba86e] block mb-3">⚡ Auto-filled from Aadhaar</span>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <InputField label="Full Name" isMandatory value={data.fullName} onChange={e => update({ fullName: e.target.value })} isDisabled inputSize="md" />
              <InputField label="Date of Birth" isMandatory value={data.dob} type="date" onChange={e => update({ dob: e.target.value })} isDisabled inputSize="md" />
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-[#3b3b3b]">Gender</span>
                  <span className="text-sm font-medium text-[#ed1b36]">*</span>
                </div>
                <div className="flex gap-6">
                  <Radio variant="standard" size="md" checked={data.gender === 'Male'} onChange={() => update({ gender: 'Male' })} disabled>Male</Radio>
                  <Radio variant="standard" size="md" checked={data.gender === 'Female'} onChange={() => update({ gender: 'Female' })} disabled>Female</Radio>
                  <Radio variant="standard" size="md" checked={data.gender === 'Other'} onChange={() => update({ gender: 'Other' })} disabled>Other</Radio>
                </div>
              </div>
              <InputField label="Father's Name" isMandatory value={data.fatherName} onChange={e => update({ fatherName: e.target.value })} isDisabled inputSize="md" />
            </div>
          </div>

          <Divider dividerType="line" size="0.5" />

          {/* PAN Verification */}
          <div className="flex flex-col gap-4">
            <InputField
              label="PAN Number"
              isMandatory
              placeholder="ABCDE1234F"
              value={data.panNumber}
              onChange={e => update({ panNumber: e.target.value.toUpperCase().slice(0, 10), panVerified: false })}
              helperTextBottom="Must match Aadhaar name for linkage compliance"
              isDisabled={data.panVerified}
              inputSize="md"
            />
            {!data.panVerified && (
              <Button variant="black" buttonStyle="primary" size="md" text="Verify PAN" isDisabled={data.panNumber.length !== 10} onClick={verifyPan} className="self-start" />
            )}
            {data.panVerified && (
              <div className="flex items-center gap-2 text-sm font-medium text-[#1ba86e]">✅ PAN verified — Aadhaar-PAN linkage confirmed</div>
            )}
          </div>
        </>
      )}
    </FormCard>
  )
}
