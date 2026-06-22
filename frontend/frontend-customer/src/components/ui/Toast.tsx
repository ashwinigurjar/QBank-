import { useEffect } from 'react'

interface Props {
  message: string
  type?: 'success' | 'error' | 'info'
  onClose: () => void
}

const typeStyles = {
  success: 'bg-[#00C48C] text-white',
  error: 'bg-[#FF4D4D] text-white',
  info: 'bg-[#0B4FD8] text-white',
}

export default function Toast({ message, type = 'info', onClose }: Props) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <div
        className={`flex items-center gap-3 px-5 py-3 rounded-lg shadow-lg text-sm font-medium max-w-sm ${typeStyles[type]}`}
      >
        {message}
        <button onClick={onClose} className="ml-2 opacity-80 hover:opacity-100">
          ✕
        </button>
      </div>
    </div>
  )
}
