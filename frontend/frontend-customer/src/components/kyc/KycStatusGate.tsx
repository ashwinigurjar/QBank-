import type { ReactNode } from 'react'
import { useAuthStore } from '../../store/authStore'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

export default function KycStatusGate({ children, fallback = null }: Props) {
  const { user } = useAuthStore()

  if (user?.kycStatus !== 'approved') {
    return <>{fallback}</>
  }

  return <>{children}</>
}
