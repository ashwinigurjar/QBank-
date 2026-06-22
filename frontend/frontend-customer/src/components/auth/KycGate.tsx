import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

interface Props {
  children: ReactNode
}

export default function KycGate({ children }: Props) {
  const { user } = useAuthStore()

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  if (user.kycStatus !== 'approved') {
    // Not yet KYC approved — send to status page or onboarding
    if (user.kycStatus === 'not_started') {
      return <Navigate to="/onboarding" replace />
    }
    return <Navigate to="/kyc-status" replace />
  }

  return <>{children}</>
}
