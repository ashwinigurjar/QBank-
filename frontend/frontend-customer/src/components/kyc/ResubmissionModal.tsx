import { useState, useRef } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { kycApi } from '../../api/kycApi'

interface Props {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function ResubmissionModal({ open, onClose, onSuccess }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      await kycApi.resubmit(file, 'passport', message)
      onSuccess()
      onClose()
    } catch {
      setError('Resubmission failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Resubmit Document">
      <div className="space-y-4 mb-6">
        <p className="text-sm text-[#6B7280]">
          Please upload an updated document to complete your KYC review.
        </p>

        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-[#E5E7EB] rounded-card p-6 text-center cursor-pointer hover:border-[#0B4FD8]/40 transition-colors"
        >
          {file ? (
            <p className="text-sm text-[#00C48C]">✓ {file.name}</p>
          ) : (
            <p className="text-sm text-[#6B7280]">Click to upload document</p>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#111827] mb-1">Message (optional)</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder="Add any additional context..."
            className="w-full py-2 px-3 border border-[#E5E7EB] rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30"
          />
        </div>
      </div>

      {error && <p className="text-sm text-[#FF4D4D] mb-4">{error}</p>}

      <div className="flex gap-3">
        <Button variant="ghost" onClick={onClose} className="flex-1">Cancel</Button>
        <Button loading={loading} disabled={!file} onClick={handleSubmit} className="flex-1">
          Resubmit
        </Button>
      </div>
    </Modal>
  )
}
