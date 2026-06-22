import { forwardRef } from 'react'
import Spinner from './Spinner'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  children: React.ReactNode
}

const variantClasses: Record<string, string> = {
  primary:
    'bg-[#4361EE] hover:bg-[#3451D8] text-white shadow-sm disabled:opacity-50',
  secondary:
    'bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] text-[#374151] disabled:opacity-50',
  ghost:
    'bg-transparent hover:bg-[#F3F4F6] text-[#374151] disabled:opacity-50',
  danger:
    'bg-red-600 hover:bg-red-700 text-white shadow-sm disabled:opacity-50',
}

const sizeClasses: Record<string, string> = {
  sm: 'py-1.5 px-3 text-xs',
  md: 'py-2 px-4 text-sm',
  lg: 'py-3 px-6 text-base',
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, disabled, children, className = '', ...rest }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`
          inline-flex items-center justify-center gap-2 rounded-[8px] font-medium
          transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#4361EE] focus:ring-offset-1
          cursor-pointer select-none
          ${variantClasses[variant]}
          ${sizeClasses[size]}
          ${className}
        `}
        {...rest}
      >
        {loading && <Spinner size="sm" />}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
export default Button
