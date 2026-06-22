import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useKycStatus } from '../hooks/useKycStatus'
import { useAuthStore } from '../store/authStore'
import ResubmissionModal from '../components/kyc/ResubmissionModal'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

const statusConfig: Record<string, { icon: string; color: string; title: string; desc: string }> = {
  pending: {
    icon: '⏳',
    color: 'text-[#F5A623]',
    title: 'Application Submitted',
    desc: 'Your KYC application is in the queue for review.',
  },
  under_review: {
    icon: '🔍',
    color: 'text-[#0B4FD8]',
    title: 'Under Review',
    desc: 'Our compliance team is reviewing your documents.',
  },
  action_required: {
    icon: '⚠',
    color: 'text-[#F5A623]',
    title: 'Action Required',
    desc: 'We need additional information or documents from you.',
  },
  approved: {
    icon: '✓',
    color: 'text-[#00C48C]',
    title: 'Approved',
    desc: 'Your account is fully verified and active.',
  },
  rejected: {
    icon: '✕',
    color: 'text-[#FF4D4D]',
    title: 'Application Closed',
    desc: 'Unfortunately, we were unable to approve your application.',
  },
  flagged: {
    icon: '🚩',
    color: 'text-[#FF4D4D]',
    title: 'Flagged for Review',
    desc: 'Your application requires additional compliance review.',
  },
}

export default function KycStatusPage() {
  const { data, isLoading, isFetching, refetch } = useKycStatus()
  const { updateKycStatus } = useAuthStore()
  const navigate = useNavigate()
  const [showResubmit, setShowResubmit] = useState(false)

  const status = data?.status ?? 'pending'

  useEffect(() => {
    if (!isLoading && !isFetching && status === 'approved') {
      updateKycStatus('approved')
      navigate('/dashboard')
    }
  }, [status, isLoading, isFetching, navigate, updateKycStatus])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F7]">
        <Spinner />
      </div>
    )
  }

  const config = statusConfig[status] ?? statusConfig.pending

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B4FD8] to-[#1a3a8f] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-card p-8 shadow-2xl text-center">
          <div className={`text-6xl mb-4 ${config.color}`}>{config.icon}</div>
          <h1 className="text-xl font-heading font-bold text-[#111827] mb-2">{config.title}</h1>
          <p className="text-sm text-[#6B7280] mb-2">{config.desc}</p>

          {data?.reference && (
            <p className="text-xs font-mono text-[#6B7280] mb-4">Ref: {data.reference}</p>
          )}

          {data?.adminNote && (
            <div className="mb-4 p-4 bg-[#F5F5F7] rounded-lg text-left">
              <p className="text-xs font-medium text-[#6B7280] mb-1">Note from compliance team:</p>
              <p className="text-sm text-[#111827]">{data.adminNote}</p>
            </div>
          )}

          <div className="space-y-3">
            {status === 'action_required' && (
              <Button onClick={() => setShowResubmit(true)} className="w-full">
                Upload Documents
              </Button>
            )}

            <Button variant="secondary" onClick={() => refetch()} className="w-full">
              Refresh Status
            </Button>

            <p className="text-xs text-[#6B7280]">Status refreshes automatically every 30 seconds</p>
          </div>
        </div>
      </div>

      {showResubmit && (
        <ResubmissionModal
          open={showResubmit}
          onClose={() => setShowResubmit(false)}
          onSuccess={() => {
            setShowResubmit(false)
            refetch()
          }}
        />
      )}
    </div>
  )
}
