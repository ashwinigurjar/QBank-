import { useState } from 'react'
import type { WizardData } from './OnboardingWizard'
import Button from '../ui/Button'

interface Props {
  data: Partial<WizardData>
  onUpdate: (d: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
}

const incomeSources = [
  'Employment',
  'Self-Employment',
  'Business Income',
  'Investments',
  'Rental Income',
  'Pension',
  'Other',
]

export default function Step6ComplianceDeclaration({ data, onUpdate, onNext, onBack }: Props) {
  const [isPep, setIsPep] = useState(data.isPep ?? false)
  const [incomeSource, setIncomeSource] = useState(data.incomeSource ?? '')
  const [consented, setConsented] = useState(false)

  const canContinue = !!incomeSource && consented

  const handleNext = () => {
    onUpdate({ isPep, incomeSource })
    onNext()
  }

  return (
    <div>
      <h2 className="text-xl font-heading font-bold text-[#111827] mb-1">Compliance declaration</h2>
      <p className="text-sm text-[#6B7280] mb-6">Required for regulatory compliance (AML/KYC)</p>

      <div className="mb-5">
        <label className="block text-sm font-medium text-[#111827] mb-1">Source of Funds</label>
        <select
          value={incomeSource}
          onChange={(e) => setIncomeSource(e.target.value)}
          className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30"
        >
          <option value="">Select source of funds</option>
          {incomeSources.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="mb-5 p-4 border border-[#E5E7EB] rounded-card">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="pep"
            checked={isPep}
            onChange={(e) => setIsPep(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#0B4FD8]"
          />
          <label htmlFor="pep" className="text-sm text-[#111827]">
            I am a Politically Exposed Person (PEP) or closely associated with one
          </label>
        </div>
        <p className="text-xs text-[#6B7280] mt-2 ml-7">
          A PEP is a person who holds or has held a prominent public function. You must declare this status.
        </p>
      </div>

      <div className="mb-6 p-4 border border-[#E5E7EB] rounded-card">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="consent"
            checked={consented}
            onChange={(e) => setConsented(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#0B4FD8]"
          />
          <label htmlFor="consent" className="text-sm text-[#111827]">
            I confirm the information provided is accurate and I consent to identity verification and AML screening as required by law.
          </label>
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="flex-1">
          ← Back
        </Button>
        <Button onClick={handleNext} disabled={!canContinue} className="flex-grow">
          Continue →
        </Button>
      </div>
    </div>
  )
}
