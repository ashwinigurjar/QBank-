import { useState } from 'react'
import type { WizardData } from './OnboardingWizard'
import Button from '../ui/Button'
import { kycApi } from '../../api/kycApi'

interface Props {
  data: Partial<WizardData>
  onComplete: () => void
  onBack: () => void
}

export default function Step7ReviewSubmit({ data, onComplete, onBack }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)

    try {
      await kycApi.submit({
        applicationData: {
          isPep: data.isPep,
          incomeSource: data.incomeSource,
          parsedData: data.parsedData,
          accountType: data.accountType,
          countryOfResidence: data.countryOfResidence,
        },
        documentRefs: [data.documentId, data.selfieDocumentId].filter(Boolean) as string[],
      })
      onComplete()
    } catch {
      setError('Submission failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const rows: Array<{ label: string; value: string }> = [
    { label: 'Account Type', value: data.accountType ?? '—' },
    { label: 'Name', value: `${data.firstName ?? ''} ${data.lastName ?? ''}` },
    { label: 'Email', value: data.email ?? '—' },
    { label: 'Phone', value: data.phoneNumber ?? '—' },
    { label: 'Date of Birth', value: data.dateOfBirth ?? '—' },
    { label: 'Country', value: data.countryOfResidence ?? '—' },
    { label: 'Currency', value: data.nativeCurrency ?? '—' },
    { label: 'Income Source', value: data.incomeSource ?? '—' },
    { label: 'PEP Status', value: data.isPep ? 'Yes (PEP)' : 'No' },
  ]

  return (
    <div>
      <h2 className="text-xl font-heading font-bold text-[#111827] mb-1">Review & Submit</h2>
      <p className="text-sm text-[#6B7280] mb-6">Please review your details before submitting your KYC application.</p>

      <div className="border border-[#E5E7EB] rounded-card overflow-hidden mb-6">
        {rows.map((row, i) => (
          <div
            key={row.label}
            className={`flex justify-between px-4 py-2.5 text-sm ${i % 2 === 0 ? 'bg-[#F5F5F7]' : 'bg-white'}`}
          >
            <span className="text-[#6B7280]">{row.label}</span>
            <span className="font-medium text-[#111827] capitalize">{row.value}</span>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-[#FF4D4D]/10 text-[#FF4D4D] text-sm rounded-lg">{error}</div>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="flex-1">
          ← Back
        </Button>
        <Button onClick={handleSubmit} loading={loading} className="flex-grow">
          Submit Application ✓
        </Button>
      </div>
    </div>
  )
}
