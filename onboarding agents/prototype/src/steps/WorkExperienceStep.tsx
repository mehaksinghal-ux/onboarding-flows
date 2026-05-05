import { Button, InputField, Dropdown } from '../tarmac'
import { FormCard } from '../components/FormCard'
import type { FormData } from '../App'

type Props = { data: FormData; update: (u: Partial<FormData>) => void; onNext: () => void; onBack: () => void }

const EXPERIENCE_OPTIONS = [
  { value: '0-1', label: '0-1 years' },
  { value: '1-3', label: '1-3 years' },
  { value: '3-5', label: '3-5 years' },
  { value: '5-10', label: '5-10 years' },
  { value: '10+', label: '10+ years' },
]

export function WorkExperienceStep({ data, update, onNext, onBack }: Props) {
  const canContinue = data.lastCompanyName && data.totalExperience && data.previousRole && data.durationStart && data.durationEnd

  return (
    <FormCard
      title="Work Experience"
      footer={
        <>
          <Button variant="black" buttonStyle="secondary" size="md" text="Back" onClick={onBack} />
          <Button variant="black" buttonStyle="primary" size="md" text="Continue" isDisabled={!canContinue} onClick={canContinue ? onNext : undefined} />
        </>
      }
    >
      <div className="grid grid-cols-2 gap-x-6 gap-y-6">
        <InputField
          label="Last Company Name"
          isMandatory
          placeholder="Enter company name"
          value={data.lastCompanyName}
          onChange={e => update({ lastCompanyName: e.target.value })}
          inputSize="md"
        />
        <InputField
          label="Previous Role / Designation"
          isMandatory
          placeholder="Enter your role"
          value={data.previousRole}
          onChange={e => update({ previousRole: e.target.value })}
          inputSize="md"
        />
        <Dropdown
          label="Total Experience"
          isMandatory
          placeholder="Select experience"
          options={EXPERIENCE_OPTIONS}
          value={data.totalExperience}
          onChange={v => update({ totalExperience: v })}
          dropdownSize="md"
        />
        <div /> {/* spacer for grid alignment */}
        <InputField
          label="Employed From"
          isMandatory
          type="date"
          value={data.durationStart}
          onChange={e => update({ durationStart: e.target.value })}
          inputSize="md"
        />
        <InputField
          label="Employed To"
          isMandatory
          type="date"
          value={data.durationEnd}
          onChange={e => update({ durationEnd: e.target.value })}
          inputSize="md"
        />
      </div>
    </FormCard>
  )
}
