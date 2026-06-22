import { useState, useRef } from 'react'
import type { WizardData } from './OnboardingWizard'
import Button from '../ui/Button'
import { kycApi } from '../../api/kycApi'

interface Props {
  data: Partial<WizardData>
  onUpdate: (d: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
}

export default function Step4DocumentUpload({ data, onUpdate, onNext, onBack }: Props) {
  const [idFile, setIdFile] = useState<File | null>(null)
  const [selfieFile, setSelfieFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploaded, setUploaded] = useState(false)
  const idRef = useRef<HTMLInputElement>(null)
  const selfieRef = useRef<HTMLInputElement>(null)

  // We need a temporary applicationId — in a real flow this would be created first
  const tempAppId = data.accountId ?? 'temp'

  const handleUpload = async () => {
    if (!idFile || !selfieFile || !data.identityId) return
    setLoading(true)
    setError(null)

    try {
      const idRes = await kycApi.uploadDocument(idFile, 'passport', tempAppId)
      const selfieRes = await kycApi.uploadDocument(selfieFile, 'selfie', tempAppId)

      onUpdate({
        documentId: idRes.data.documentId,
        selfieDocumentId: selfieRes.data.documentId,
      })
      setUploaded(true)
      onNext()
    } catch {
      setError('Upload failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 className="text-xl font-heading font-bold text-[#111827] mb-1">Upload documents</h2>
      <p className="text-sm text-[#6B7280] mb-6">
        Please upload a valid ID document and a selfie for identity verification.
      </p>

      <div className="mb-4">
        <label className="block text-sm font-medium text-[#111827] mb-2">ID Document (Passport / Driving Licence)</label>
        <div
          onClick={() => idRef.current?.click()}
          className="border-2 border-dashed border-[#E5E7EB] rounded-card p-6 text-center cursor-pointer hover:border-[#0B4FD8]/40 transition-colors"
        >
          {idFile ? (
            <p className="text-sm text-[#00C48C] font-medium">✓ {idFile.name}</p>
          ) : (
            <p className="text-sm text-[#6B7280]">Click to upload or drag & drop</p>
          )}
          <input
            ref={idRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => setIdFile(e.target.files?.[0] ?? null)}
          />
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-[#111827] mb-2">Selfie Photo</label>
        <div
          onClick={() => selfieRef.current?.click()}
          className="border-2 border-dashed border-[#E5E7EB] rounded-card p-6 text-center cursor-pointer hover:border-[#0B4FD8]/40 transition-colors"
        >
          {selfieFile ? (
            <p className="text-sm text-[#00C48C] font-medium">✓ {selfieFile.name}</p>
          ) : (
            <p className="text-sm text-[#6B7280]">Upload a clear selfie photo</p>
          )}
          <input
            ref={selfieRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setSelfieFile(e.target.files?.[0] ?? null)}
          />
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-[#FF4D4D]/10 text-[#FF4D4D] text-sm rounded-lg">{error}</div>
      )}

      {uploaded && (
        <div className="mb-4 p-3 bg-[#00C48C]/10 text-[#00C48C] text-sm rounded-lg">
          Documents uploaded successfully!
        </div>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="flex-1">
          ← Back
        </Button>
        <Button
          onClick={handleUpload}
          loading={loading}
          disabled={!idFile || !selfieFile}
          className="flex-grow"
        >
          Upload & Continue →
        </Button>
      </div>
    </div>
  )
}
