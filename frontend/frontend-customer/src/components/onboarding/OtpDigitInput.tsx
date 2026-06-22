import { useRef, type ClipboardEvent } from 'react'

interface Props {
  value: string[]
  onChange: (value: string[]) => void
  length?: number
  disabled?: boolean
}

export default function OtpDigitInput({ value, onChange, length = 6, disabled = false }: Props) {
  const refs = useRef<Array<HTMLInputElement | null>>([])

  const handleChange = (index: number, char: string) => {
    if (!/^\d?$/.test(char)) return
    const next = [...value]
    next[index] = char
    onChange(next)
    if (char && index < length - 1) {
      refs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      refs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    const next = Array(length).fill('')
    pasted.split('').forEach((c, i) => {
      next[i] = c
    })
    onChange(next)
    refs.current[Math.min(pasted.length, length - 1)]?.focus()
  }

  return (
    <div className="flex gap-3">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] ?? ''}
          disabled={disabled}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={i === 0 ? handlePaste : undefined}
          className="w-12 h-12 text-center text-xl font-mono font-bold border-2 rounded-lg
            border-[#E5E7EB] focus:border-[#0B4FD8] focus:outline-none
            bg-white text-[#111827] transition-colors
            disabled:bg-[#F5F5F7] disabled:cursor-not-allowed"
        />
      ))}
    </div>
  )
}
