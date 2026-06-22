import type { ReactNode } from 'react'
import { useEffect } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
}

export default function Modal({ open, onClose, title, children, className = '' }: Props) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative bg-white rounded-card shadow-xl w-full max-w-md p-6 ${className}`}
      >
        {title && (
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-heading font-semibold text-[#111827]">{title}</h2>
            <button
              onClick={onClose}
              className="text-[#6B7280] hover:text-[#111827] transition-colors p-1"
            >
              ✕
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
