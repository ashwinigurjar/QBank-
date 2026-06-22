import { forwardRef } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = '', id, ...rest }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-[#374151]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`
            w-full border rounded-[8px] py-2 px-3 text-sm text-[#111827] placeholder:text-[#9CA3AF]
            focus:outline-none focus:ring-2 focus:ring-[#4361EE] transition-all
            ${error ? 'border-red-500 focus:ring-red-400' : 'border-[#E5E7EB]'}
            disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF] disabled:cursor-not-allowed
            ${className}
          `}
          {...rest}
        />
        {helperText && !error && (
          <p className="text-xs text-[#6B7280]">{helperText}</p>
        )}
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    )
  }
)

Input.displayName = 'Input'
export default Input
