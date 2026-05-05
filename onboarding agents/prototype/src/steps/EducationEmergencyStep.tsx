import { Button, InputField, Dropdown, Divider } from '../tarmac'
import { FormCard } from '../components/FormCard'
import type { FormData } from '../App'

type Props = { data: FormData; update: (u: Partial<FormData>) => void; onNext: () => void; onBack: () => void }

const QUALIFICATIONS = [
  { value: 'below_10th', label: 'Below 10th' },
  { value: '10th', label: '10th Pass' },
  { value: '12th', label: '12th Pass' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'graduate', label: 'Graduate' },
  { value: 'post_graduate', label: 'Post Graduate' },
]

export function EducationEmergencyStep({ data, update, onNext, onBack }: Props) {
  const canContinue = data.highestQualification && data.emergencyContactName && data.emergencyContactNumber.length === 10

  return (
    <FormCard
      title="Education & Emergency Contact"
      footer={
        <>
          <Button variant="black" buttonStyle="secondary" size="md" text="Back" onClick={onBack} />
          <Button variant="black" buttonStyle="primary" size="md" text="Continue" isDisabled={!canContinue} onClick={canContinue ? onNext : undefined} />
        </>
      }
    >
      {/* Education */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-6">
        <Dropdown
          label="Highest Qualification"
          isMandatory
          placeholder="Select qualification"
          options={QUALIFICATIONS}
          value={data.highestQualification}
          onChange={v => update({ highestQualification: v })}
          dropdownSize="md"
        />
        <InputField
          label="Field of Study"
          placeholder="e.g., Commerce, Science (optional)"
          value={data.fieldOfStudy}
          onChange={e => update({ fieldOfStudy: e.target.value })}
          inputSize="md"
        />
        <InputField
          label="Institution Name"
          placeholder="School / College name (optional)"
          value={data.institutionName}
          onChange={e => update({ institutionName: e.target.value })}
          inputSize="md"
        />
      </div>

      <Divider dividerType="line" size="0.5" />

      {/* Emergency Contact */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-6">
        <InputField
          label="Emergency Contact Name"
          isMandatory
          placeholder="Full name of emergency contact"
          value={data.emergencyContactName}
          onChange={e => update({ emergencyContactName: e.target.value })}
          inputSize="md"
        />
        <InputField
          label="Emergency Contact Number"
          isMandatory
          placeholder="Enter 10-digit number"
          styleVariant="addonLeft"
          addonText="+91"
          value={data.emergencyContactNumber}
          onChange={e => update({ emergencyContactNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })}
          inputSize="md"
        />
      </div>
    </FormCard>
  )
}
