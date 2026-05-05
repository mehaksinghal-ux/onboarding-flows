import { Button, InputField, Checkbox, Divider } from '../tarmac'
import { FormCard } from '../components/FormCard'
import type { FormData } from '../App'

type Props = { data: FormData; update: (u: Partial<FormData>) => void; onNext: () => void; onBack: () => void }

export function AddressStep({ data, update, onNext, onBack }: Props) {
  const simulatePincodeLookup = (pincode: string, prefix: '' | 'permanent') => {
    const pincodeKey = prefix ? 'permanentPincode' : 'pincode'
    const cityKey = prefix ? 'permanentCity' : 'city'
    const stateKey = prefix ? 'permanentState' : 'state'
    update({ [pincodeKey]: pincode })
    if (pincode.length === 6) {
      setTimeout(() => update({ [cityKey]: 'Noida', [stateKey]: 'Uttar Pradesh' }), 400)
    } else {
      update({ [cityKey]: '', [stateKey]: '' })
    }
  }

  const handleSameAsCurrent = (checked: boolean) => {
    update({
      permanentSameAsCurrent: checked,
      ...(checked ? {
        permanentAddress: data.currentAddress,
        permanentPincode: data.pincode,
        permanentCity: data.city,
        permanentState: data.state,
      } : {
        permanentAddress: '', permanentPincode: '', permanentCity: '', permanentState: '',
      })
    })
  }

  const canContinue = data.currentAddress && data.pincode.length === 6 && data.city && data.state &&
    (data.permanentSameAsCurrent || (data.permanentAddress && data.permanentPincode.length === 6 && data.permanentCity && data.permanentState))

  return (
    <FormCard
      title="Address Details"
      footer={
        <>
          <Button variant="black" buttonStyle="secondary" size="md" text="Back" onClick={onBack} />
          <Button variant="black" buttonStyle="primary" size="md" text="Continue" isDisabled={!canContinue} onClick={canContinue ? onNext : undefined} />
        </>
      }
    >
      {/* Current Address */}
      <div className="flex flex-col gap-6">
        <InputField
          label="Current Address"
          isMandatory
          placeholder="House/Flat No., Street, Locality"
          value={data.currentAddress}
          onChange={e => update({ currentAddress: e.target.value })}
          inputSize="md"
          helperTextBottom={data.aadhaarVerified ? '⚡ Pre-filled from Aadhaar — you can edit' : undefined}
        />
        <div className="grid grid-cols-2 gap-x-6 gap-y-6">
          <InputField
            label="Pincode"
            isMandatory
            placeholder="Enter 6-digit pincode"
            value={data.pincode}
            onChange={e => simulatePincodeLookup(e.target.value.replace(/\D/g, '').slice(0, 6), '')}
            helperTextBottom="City & state auto-filled from pincode"
            inputSize="md"
          />
          <div /> {/* spacer */}
          <InputField
            label="City"
            isMandatory
            value={data.city}
            onChange={e => update({ city: e.target.value })}
            isDisabled={!!data.city}
            inputSize="md"
            placeholder="Auto-filled from pincode"
          />
          <InputField
            label="State"
            isMandatory
            value={data.state}
            onChange={e => update({ state: e.target.value })}
            isDisabled={!!data.state}
            inputSize="md"
            placeholder="Auto-filled from pincode"
          />
        </div>
      </div>

      <Divider dividerType="line" size="0.5" />

      {/* Permanent Address */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="text-sm font-medium text-[#2b2b2b]">Permanent Address</span>
            <span className="text-sm font-medium text-[#ed1b36]">*</span>
          </div>
          <Checkbox
            tarmacVariant="standard"
            tarmacStyle="box"
            size="sm"
            checked={data.permanentSameAsCurrent}
            onChange={handleSameAsCurrent}
          >
            Same as current address
          </Checkbox>
        </div>

        {!data.permanentSameAsCurrent && (
          <>
            <InputField
              label="Permanent Address"
              isMandatory
              placeholder="House/Flat No., Street, Locality"
              value={data.permanentAddress}
              onChange={e => update({ permanentAddress: e.target.value })}
              inputSize="md"
            />
            <div className="grid grid-cols-2 gap-x-6 gap-y-6">
              <InputField
                label="Pincode"
                isMandatory
                placeholder="Enter 6-digit pincode"
                value={data.permanentPincode}
                onChange={e => simulatePincodeLookup(e.target.value.replace(/\D/g, '').slice(0, 6), 'permanent')}
                inputSize="md"
              />
              <div />
              <InputField label="City" isMandatory value={data.permanentCity} onChange={e => update({ permanentCity: e.target.value })} isDisabled={!!data.permanentCity} inputSize="md" placeholder="Auto-filled" />
              <InputField label="State" isMandatory value={data.permanentState} onChange={e => update({ permanentState: e.target.value })} isDisabled={!!data.permanentState} inputSize="md" placeholder="Auto-filled" />
            </div>
          </>
        )}

        {data.permanentSameAsCurrent && (
          <div className="bg-[#f6f7f8] rounded-md p-4 text-sm text-[#737373]">
            Permanent address will be the same as current address.
          </div>
        )}
      </div>
    </FormCard>
  )
}
