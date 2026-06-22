import { useRef, KeyboardEvent, ClipboardEvent } from 'react'

interface Props {
  length?: number
  value: string
  onChange: (val: string) => void
  disabled?: boolean
}

export default function OtpInput({ length = 6, value, onChange, disabled }: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([])

  const digits = value.split('').concat(Array(length).fill('')).slice(0, length)

  const handleChange = (idx: number, char: string) => {
    const cleaned = char.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[idx] = cleaned
    onChange(next.join(''))
    if (cleaned && idx < length - 1) {
      refs.current[idx + 1]?.focus()
    }
  }

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      refs.current[idx - 1]?.focus()
    }
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    onChange(pasted.padEnd(length, '').slice(0, length))
    refs.current[Math.min(pasted.length, length - 1)]?.focus()
  }

  return (
    <div className="flex gap-2 justify-center">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          disabled={disabled}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className={`
            w-11 h-12 text-center text-lg font-bold border rounded-[8px]
            focus:outline-none focus:ring-2 focus:ring-[#4361EE] transition-all
            ${d ? 'border-[#4361EE] bg-[#EEF2FF] text-[#4361EE]' : 'border-[#E5E7EB] text-[#111827]'}
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        />
      ))}
    </div>
  )
}
