import { useState, useEffect } from 'react'
import type { WizardData } from './OnboardingWizard'
import Button from '../ui/Button'
import { kycApi } from '../../api/kycApi'

interface Props {
  data: Partial<WizardData>
  onUpdate: (d: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
}

const stages = [
  { id: 'document_read', label: 'Reading document' },
  { id: 'selfie_match', label: 'Matching selfie' },
  { id: 'address_extraction', label: 'Extracting address' },
  { id: 'field_prefill', label: 'Pre-filling form' },
]

export default function Step5AiReview({ data, onUpdate, onNext, onBack }: Props) {
  const [parsing, setParsing] = useState(false)
  const [completedStages, setCompletedStages] = useState<string[]>([])
  const [parsedData, setParsedData] = useState<Record<string, string>>(data.parsedData ?? {})
  const [selfieScore, setSelfieScore] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [parsed, setParsed] = useState(false)

  useEffect(() => {
    if (data.documentId && data.selfieDocumentId && !parsed) {
      runAiParse()
    }
  }, [])

  const runAiParse = async () => {
    if (!data.documentId || !data.selfieDocumentId) return
    setParsing(true)
    setError(null)

    try {
      // Simulate staged progress
      for (const stage of stages) {
        await new Promise((r) => setTimeout(r, 700))
        setCompletedStages((prev) => [...prev, stage.id])
      }

      const res = await kycApi.aiParse(data.documentId, data.selfieDocumentId)
      const pd = res.data.parsedData
      const mapped: Record<string, string> = {
        firstName: pd.firstName,
        lastName: pd.lastName,
        dateOfBirth: pd.dateOfBirth,
        addressLine1: pd.addressLine1,
        city: pd.city,
        postcode: pd.postcode,
        country: pd.country,
      }
      setParsedData(mapped)
      setSelfieScore(res.data.selfieMatchScore)
      onUpdate({ parsedData: mapped })
      setParsed(true)
    } catch {
      setError('AI parsing failed. You can proceed manually.')
      setParsed(true)
    } finally {
      setParsing(false)
    }
  }

  return (
    <div>
      <h2 className="text-xl font-heading font-bold text-[#111827] mb-1">AI document review</h2>
      <p className="text-sm text-[#6B7280] mb-6">Our AI is analysing your documents</p>

      {/* AI pipeline */}
      <div className="mb-6 space-y-3">
        {stages.map((stage) => {
          const done = completedStages.includes(stage.id)
          const active = parsing && !done && completedStages.length === stages.findIndex((s) => s.id === stage.id)
          return (
            <div key={stage.id} className="flex items-center gap-3">
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs transition-colors
                  ${done ? 'bg-[#00C48C] text-white' : active ? 'bg-[#0B4FD8] animate-pulse' : 'bg-[#E5E7EB]'}`}
              >
                {done ? '✓' : ''}
              </div>
              <span className={`text-sm ${done ? 'text-[#111827]' : 'text-[#6B7280]'}`}>{stage.label}</span>
            </div>
          )
        })}
      </div>

      {selfieScore !== null && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${selfieScore >= 0.8 ? 'bg-[#00C48C]/10 text-[#00C48C]' : 'bg-[#F5A623]/10 text-[#F5A623]'}`}>
          Selfie match score: {(selfieScore * 100).toFixed(0)}%
          {selfieScore >= 0.8 ? ' ✓ Good match' : ' ⚠ Low confidence'}
        </div>
      )}

      {/* Editable pre-filled form */}
      {parsed && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          {Object.entries(parsedData).map(([key, val]) => (
            <div key={key}>
              <label className="block text-xs text-[#6B7280] mb-1 capitalize">
                {key.replace(/([A-Z])/g, ' $1')}
              </label>
              <input
                value={val}
                onChange={(e) =>
                  setParsedData((prev) => ({ ...prev, [key]: e.target.value }))
                }
                className="w-full py-1.5 px-3 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30"
              />
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-[#F5A623]/10 text-[#F5A623] text-sm rounded-lg">{error}</div>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="flex-1">
          ← Back
        </Button>
        <Button onClick={onNext} disabled={parsing} className="flex-grow">
          Continue →
        </Button>
      </div>
    </div>
  )
}
