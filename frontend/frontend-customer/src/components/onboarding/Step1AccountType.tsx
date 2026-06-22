import type { WizardData } from './OnboardingWizard'
import Button from '../ui/Button'

interface Props {
  data: Partial<WizardData>
  onUpdate: (d: Partial<WizardData>) => void
  onNext: () => void
}

const currencies = [
  { value: 'GBP', label: '🇬🇧 GBP — British Pound' },
  { value: 'EUR', label: '🇪🇺 EUR — Euro' },
  { value: 'USD', label: '🇺🇸 USD — US Dollar' },
]

export default function Step1AccountType({ data, onUpdate, onNext }: Props) {
  const canContinue = !!data.accountType && !!data.nativeCurrency && !!data.countryOfResidence

  return (
    <div>
      <h2 className="text-xl font-heading font-bold text-[#111827] mb-1">Choose account type</h2>
      <p className="text-sm text-[#6B7280] mb-6">Select the type of account you want to open</p>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {(['individual', 'business'] as const).map((type) => (
          <button
            key={type}
            onClick={() => onUpdate({ accountType: type })}
            className={`p-4 border-2 rounded-card text-left transition-colors ${
              data.accountType === type
                ? 'border-[#0B4FD8] bg-[#EEF2FF]'
                : 'border-[#E5E7EB] hover:border-[#0B4FD8]/40'
            }`}
          >
            <div className="text-2xl mb-2">{type === 'individual' ? '👤' : '🏢'}</div>
            <div className="font-semibold text-sm capitalize text-[#111827]">{type}</div>
            <div className="text-xs text-[#6B7280] mt-1">
              {type === 'individual' ? 'Personal banking for individuals' : 'Business accounts & team access'}
            </div>
          </button>
        ))}
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-[#111827] mb-1">Country of Residence</label>
        <input
          type="text"
          value={data.countryOfResidence ?? ''}
          onChange={(e) => onUpdate({ countryOfResidence: e.target.value })}
          placeholder="United Kingdom"
          className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30 focus:border-[#0B4FD8]"
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-[#111827] mb-1">Native Currency</label>
        <select
          value={data.nativeCurrency ?? ''}
          onChange={(e) => onUpdate({ nativeCurrency: e.target.value as WizardData['nativeCurrency'] })}
          className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30 bg-white"
        >
          <option value="">Select currency</option>
          {currencies.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      <Button onClick={onNext} disabled={!canContinue} className="w-full">
        Continue →
      </Button>
    </div>
  )
}
