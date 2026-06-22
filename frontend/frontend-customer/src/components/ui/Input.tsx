import type { InputHTMLAttributes, ReactNode } from 'react'
import { forwardRef } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helper?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, helper, leftIcon, rightIcon, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label className="text-sm font-medium text-[#111827]">
            {label}
            {props.required && <span className="text-[#FF4D4D] ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]">{leftIcon}</div>
          )}
          <input
            ref={ref}
            className={`
              w-full py-2 px-4 border rounded-lg text-sm text-[#111827] bg-white
              placeholder:text-[#9CA3AF]
              focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30 focus:border-[#0B4FD8]
              disabled:bg-[#F5F5F7] disabled:cursor-not-allowed
              transition-colors
              ${error ? 'border-[#FF4D4D]' : 'border-[#E5E7EB]'}
              ${leftIcon ? 'pl-10' : ''}
              ${rightIcon ? 'pr-10' : ''}
              ${className}
            `}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280]">{rightIcon}</div>
          )}
        </div>
        {error && <p className="text-xs text-[#FF4D4D]">{error}</p>}
        {helper && !error && <p className="text-xs text-[#6B7280]">{helper}</p>}
      </div>
    )
  },
)

Input.displayName = 'Input'
export default Input
