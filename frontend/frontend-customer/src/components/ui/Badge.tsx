import type { ReactNode } from 'react'

type Variant = 'success' | 'error' | 'warning' | 'info' | 'neutral'

interface Props {
  variant?: Variant
  children: ReactNode
  className?: string
}

const variantClasses: Record<Variant, string> = {
  success: 'bg-[#00C48C]/10 text-[#00C48C]',
  error: 'bg-[#FF4D4D]/10 text-[#FF4D4D]',
  warning: 'bg-[#F5A623]/10 text-[#F5A623]',
  info: 'bg-[#0B4FD8]/10 text-[#0B4FD8]',
  neutral: 'bg-[#F5F5F7] text-[#6B7280]',
}

export default function Badge({ variant = 'neutral', children, className = '' }: Props) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-pill text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
