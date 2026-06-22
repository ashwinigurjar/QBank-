import { useState, useEffect } from 'react'
import { profileApi } from '../../api/profileApi'
import Modal from '../ui/Modal'
import Button from '../ui/Button'

interface Props {
  enabled: boolean
  onClose: () => void
  onUpdated: () => void
}

export default function TwoFactorSetup({ enabled, onClose, onUpdated }: Props) {
  const [loading, setLoading] = useState(false)
  const [qrUrl, setQrUrl] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!enabled) {
      // Pre-generate QR code on mount
      handleToggle()
    }
  }, [])

  const handleToggle = async () => {
    setLoading(true)
    try {
      const res = await profileApi.toggle2fa(!enabled)
      if (!enabled && res.data.qrCodeUrl) {
        setQrUrl(res.data.qrCodeUrl)
      } else {
        setSuccess(true)
        onUpdated()
        setTimeout(onClose, 1500)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={enabled ? 'Disable Two-Factor Authentication' : 'Enable Two-Factor Authentication'}
    >
      {enabled ? (
        <div>
          <p className="text-sm text-[#6B7280] mb-4">
            Are you sure you want to disable 2FA? This will make your account less secure.
          </p>
          {success ? (
            <p className="text-sm text-[#00C48C]">2FA disabled successfully.</p>
          ) : (
            <div className="flex gap-3">
              <Button variant="ghost" onClick={onClose} className="flex-1">Cancel</Button>
              <Button variant="danger" loading={loading} onClick={handleToggle} className="flex-1">
                Disable 2FA
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div>
          {qrUrl ? (
            <>
              <p className="text-sm text-[#6B7280] mb-4">
                Scan this QR code with your authenticator app (e.g. Google Authenticator, Authy).
              </p>
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-white border border-[#E5E7EB] rounded-card text-xs font-mono break-all text-center text-[#6B7280]">
                  {qrUrl}
                </div>
              </div>
              <p className="text-xs text-[#6B7280] mb-4">
                After scanning, enter the code from your app on your next login.
              </p>
              <Button onClick={onClose} className="w-full">Done</Button>
            </>
          ) : (
            <div className="flex justify-center py-8">
              <div className="animate-spin h-8 w-8 rounded-full border-2 border-[#E5E7EB] border-t-[#0B4FD8]" />
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
