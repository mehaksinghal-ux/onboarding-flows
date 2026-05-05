/**
 * Tarmac TDS Component Mocks
 * 
 * These mirror the exact props from @delhivery/orca-18 Tarmac TDS components.
 * When the real package is available, replace this import:
 *   import { Button, InputField, ... } from './tarmac'
 * with:
 *   import { Button, InputField, ... } from '@delhivery/orca-18'
 */

import { useState, type ReactNode } from 'react'

// ─── Button ───
type ButtonProps = {
  variant?: 'black' | 'white' | 'info' | 'success' | 'error' | 'warning' | 'dlv_red' | 'coal'
  size?: 'lg' | 'md' | 'sm'
  buttonStyle?: 'primary' | 'secondary' | 'tertiary'
  buttonType?: 'button' | 'iconButton'
  text?: string
  isDisabled?: boolean
  isGhost?: boolean
  isLoading?: boolean
  isRounded?: boolean
  onClick?: () => void
  children?: ReactNode
  className?: string
}

export function Button({
  variant = 'black', size = 'md', buttonStyle = 'primary', text, isDisabled, isLoading, onClick, children, className = ''
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-1 font-medium transition-all rounded'
  const sizes = { lg: 'px-4 py-3 text-base', md: 'px-4 py-2 text-sm', sm: 'px-3 py-1 text-xs' }
  const styles = {
    primary: {
      black: 'bg-black text-white hover:bg-[#333]',
      white: 'bg-white text-black border border-[#e6e6e6] hover:bg-[#f7f7f7]',
      info: 'bg-[#2396fb] text-white hover:bg-[#1d7dd1]',
      success: 'bg-[#1ba86e] text-white hover:bg-[#158a5a]',
      error: 'bg-[#dc143c] text-white hover:bg-[#b8102f]',
      warning: 'bg-[#f5c828] text-[#7b6414] hover:bg-[#e0b620]',
      dlv_red: 'bg-[#ed1b36] text-white hover:bg-[#c5172d]',
      coal: 'bg-[#d4d4d4] text-[#2b2b2b] hover:bg-[#c0c0c0]',
    },
    secondary: {
      black: 'bg-transparent text-[#2b2b2b] border border-[#ccc] hover:bg-[#f7f7f7]',
      white: 'bg-transparent text-white border border-white/30 hover:bg-white/10',
      info: 'bg-transparent text-[#2396fb] border border-[#48a7fc] hover:bg-[#f0f8ff]',
      success: 'bg-transparent text-[#1ba86e] border border-[#41b686] hover:bg-[#f4fbf8]',
      error: 'bg-transparent text-[#dc143c] border border-[#e23b5d] hover:bg-[#fdf2f4]',
      warning: 'bg-transparent text-[#7b6414] border border-[#f5c828] hover:bg-[#fefaec]',
      dlv_red: 'bg-transparent text-[#ed1b36] border border-[#ed1b36] hover:bg-[#fdf2f4]',
      coal: 'bg-transparent text-[#2b2b2b] border border-[#ccc] hover:bg-[#f7f7f7]',
    },
    tertiary: {
      black: 'bg-transparent text-[#2b2b2b] hover:text-[#3b3b3b]',
      white: 'bg-transparent text-white hover:text-white/80',
      info: 'bg-transparent text-[#2396fb] hover:text-[#1d7dd1]',
      success: 'bg-transparent text-[#1ba86e] hover:text-[#158a5a]',
      error: 'bg-transparent text-[#dc143c] hover:text-[#b8102f]',
      warning: 'bg-transparent text-[#7b6414] hover:text-[#5a4a0f]',
      dlv_red: 'bg-transparent text-[#ed1b36] hover:text-[#c5172d]',
      coal: 'bg-transparent text-[#2b2b2b] hover:text-[#3b3b3b]',
    },
  }

  const disabled = isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer'
  const styleClass = styles[buttonStyle]?.[variant] || styles.primary.black

  return (
    <button className={`${base} ${sizes[size]} ${styleClass} ${disabled} ${className}`} onClick={onClick} disabled={isDisabled}>
      {isLoading && <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
      {text || children}
    </button>
  )
}

// ─── Input Field ───
type InputFieldProps = {
  inputStyle?: string
  inputType?: 'regular' | 'success' | 'infoBlue' | 'error'
  inputSize?: 'lg' | 'md' | 'sm'
  styleVariant?: 'standard' | 'addonLeft' | 'addonRight'
  label?: string
  placeholder?: string
  isDisabled?: boolean
  isGhost?: boolean
  isMandatory?: boolean
  addonText?: string
  helperTextTop?: string
  helperTextBottom?: string
  statusText?: string
  subtext?: string
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  type?: string
  className?: string
}

export function InputField({
  inputType = 'regular', inputSize = 'md', styleVariant = 'standard', label, placeholder,
  isDisabled, isMandatory, addonText, helperTextBottom, subtext, value, onChange, type = 'text', className = ''
}: InputFieldProps) {
  const borderColors = { regular: 'border-[#e6e6e6] focus-within:border-[#ccc]', success: 'border-[#41b686]', infoBlue: 'border-[#48a7fc]', error: 'border-[#e23b5d]' }
  const subtextColors = { regular: 'text-[#666]', success: 'text-[#1ba86e]', infoBlue: 'text-[#2396fb]', error: 'text-[#dc143c]' }

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium text-[#3b3b3b]">{label}</span>
          {isMandatory && <span className="text-sm font-medium text-[#ed1b36]">*</span>}
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <div className={`flex items-center bg-white border rounded-md overflow-hidden transition-colors ${borderColors[inputType]} ${isDisabled ? 'bg-[#f7f7f7] opacity-60' : ''}`}>
          {styleVariant === 'addonLeft' && addonText && (
            <div className="px-3 py-3 bg-[#f7f7f7] border-r border-[#e6e6e6] text-sm font-medium text-[#2b2b2b] shrink-0">{addonText}</div>
          )}
          <input
            type={type}
            className="flex-1 px-3 py-3 text-sm font-medium text-[#2b2b2b] placeholder:text-[#737373] outline-none bg-transparent"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            disabled={isDisabled}
          />
          {styleVariant === 'addonRight' && addonText && (
            <div className="px-3 py-3 bg-[#f7f7f7] border-l border-[#e6e6e6] text-sm font-medium text-[#2b2b2b] shrink-0">{addonText}</div>
          )}
        </div>
        {helperTextBottom && <span className="text-xs font-medium text-[#666]">{helperTextBottom}</span>}
        {subtext && <span className={`text-xs font-medium ${subtextColors[inputType]}`}>{subtext}</span>}
      </div>
    </div>
  )
}

// ─── Dropdown ───
type DropdownOption = { label: string; value: string }
type DropdownProps = {
  dropdownStyle?: string
  dropdownInputType?: 'default' | 'addonLeft' | 'addonRight'
  dropdownSize?: 'lg' | 'md' | 'sm'
  label?: string
  placeholder?: string
  options?: DropdownOption[]
  isDisabled?: boolean
  isMandatory?: boolean
  isSearchable?: boolean
  value?: string
  onChange?: (value: string) => void
  className?: string
}

export function Dropdown({
  dropdownSize = 'md', label, placeholder = 'Select an option', options = [],
  isDisabled, isMandatory, isSearchable, value, onChange, className = ''
}: DropdownProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const selected = options.find(o => o.value === value)
  const filtered = isSearchable ? options.filter(o => o.label.toLowerCase().includes(search.toLowerCase())) : options

  return (
    <div className={`flex flex-col gap-2 relative ${className}`}>
      {label && (
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium text-[#3b3b3b]">{label}</span>
          {isMandatory && <span className="text-sm font-medium text-[#ed1b36]">*</span>}
        </div>
      )}
      <button
        type="button"
        className={`flex items-center justify-between bg-white border border-[#e6e6e6] rounded-md px-3 py-3 text-sm font-medium transition-colors hover:border-[#ccc] ${isDisabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
        onClick={() => !isDisabled && setOpen(!open)}
      >
        <span className={selected ? 'text-[#2b2b2b]' : 'text-[#737373]'}>{selected?.label || placeholder}</span>
        <svg className="w-5 h-5 text-[#737373]" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" /></svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#e6e6e6] rounded-md shadow-lg z-50 max-h-60 overflow-auto">
          {isSearchable && (
            <div className="p-2 border-b border-[#e6e6e6]">
              <input className="w-full px-2 py-1.5 text-sm border border-[#e6e6e6] rounded outline-none" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          )}
          {filtered.map(o => (
            <button key={o.value} type="button" className={`w-full text-left px-3 py-2.5 text-sm hover:bg-[#f7f7f7] transition-colors ${o.value === value ? 'bg-[#f0f8ff] text-[#2396fb]' : 'text-[#2b2b2b]'}`}
              onClick={() => { onChange?.(o.value); setOpen(false); setSearch('') }}>
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Stepper ───
type StepperStep = { title: string; subtext?: string; status?: 'completed' | 'active' | 'default' }
type StepperProps = {
  steps: StepperStep[]
  orientation?: 'horizontal' | 'vertical'
  size?: 'sm' | 'md' | 'lg'
  iconStyle?: 'numeric' | 'icon' | 'black' | 'coal' | 'dlv_red' | 'blue' | 'green'
  showSubtext?: boolean
  className?: string
}

export function Stepper({ steps, size = 'md', iconStyle = 'black', className = '' }: StepperProps) {
  return (
    <div className={`flex items-start ${className}`}>
      {steps.map((step, i) => {
        const isCompleted = step.status === 'completed'
        const isActive = step.status === 'active'
        return (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-sm transition-all ${
                isCompleted ? 'bg-[#f7f7f7]' : isActive ? 'bg-[#f7f7f7] border border-[#2b2b2b]' : 'bg-[#f7f7f7]'
              }`}>
                {isCompleted ? (
                  <svg className="w-4 h-4 text-[#2b2b2b]" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2}><path d="M3 8l3.5 3.5L13 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                ) : isActive ? (
                  <div className="w-2 h-2 rounded-full bg-black" />
                ) : (
                  <div className="w-4 h-4 rounded-full bg-[#bfbfbf]" />
                )}
              </div>
              <span className={`text-base font-medium whitespace-nowrap ${isCompleted || isActive ? 'text-[#2b2b2b]' : 'text-[#cdcbcb]'}`}>{step.title}</span>
            </div>
            {i < steps.length - 1 && (
              <div className="flex-1 self-stretch flex items-center py-3 mx-0"><div className="h-px w-full bg-[#e6e6e6]" /></div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Checkbox ───
type CheckboxProps = {
  tarmacVariant?: 'standard' | 'blue' | 'green' | 'dlv_red'
  tarmacStyle?: 'box' | 'rounded'
  size?: 'lg' | 'md' | 'sm'
  children?: ReactNode
  checked?: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

export function Checkbox({ tarmacVariant = 'standard', size = 'sm', children, checked, onChange, disabled, className = '' }: CheckboxProps) {
  const sizes = { lg: 'w-6 h-6', md: 'w-5 h-5', sm: 'w-4 h-4' }
  return (
    <label className={`flex items-center gap-1.5 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <div className={`${sizes[size]} rounded border flex items-center justify-center transition-all ${
        checked ? 'bg-black border-black' : 'border-[#ccc] bg-white hover:border-[#2b2b2b]'
      }`}>
        {checked && <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={2}><path d="M2 6l3 3 5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      </div>
      {children && <span className="text-sm font-medium text-[#2b2b2b]">{children}</span>}
    </label>
  )
}

// ─── Radio ───
type RadioProps = {
  variant?: 'standard' | 'blue' | 'green' | 'dlv_red'
  radioStyle?: 'filled' | 'outlined'
  size?: 'lg' | 'md' | 'sm'
  checked?: boolean
  onChange?: () => void
  disabled?: boolean
  children?: ReactNode
  className?: string
}

export function Radio({ variant = 'standard', size = 'md', checked, onChange, disabled, children, className = '' }: RadioProps) {
  const sizes = { lg: 'w-6 h-6', md: 'w-5 h-5', sm: 'w-4 h-4' }
  return (
    <label className={`flex items-center gap-1.5 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <div className={`${sizes[size]} rounded-full border flex items-center justify-center transition-all ${
        checked ? 'border-[#2b2b2b]' : 'border-[#ccc] hover:border-[#2b2b2b]'
      }`}>
        {checked && <div className="w-2 h-2 rounded-full bg-black" />}
      </div>
      {children && <span className="text-sm font-medium text-[#2b2b2b]">{children}</span>}
    </label>
  )
}

// ─── Divider ───
type DividerProps = { dividerType?: 'line' | 'dash'; size?: '0.5' | '1' | '1.5'; orientation?: 'horizontal' | 'vertical'; className?: string }

export function Divider({ dividerType = 'line', size = '0.5', orientation = 'horizontal', className = '' }: DividerProps) {
  if (orientation === 'vertical') return <div className={`w-px bg-[#e6e6e6] self-stretch ${className}`} />
  return <hr className={`border-0 bg-[#e6e6e6] w-full ${size === '0.5' ? 'h-px' : size === '1' ? 'h-[1px]' : 'h-[1.5px]'} ${dividerType === 'dash' ? 'border-dashed border-t border-[#e6e6e6] bg-transparent' : ''} ${className}`} />
}

// ─── ThemeProvider (passthrough) ───
export function ThemeProvider({ children }: { children: ReactNode; initialSource?: string; activeTheme?: string }) {
  return <>{children}</>
}
