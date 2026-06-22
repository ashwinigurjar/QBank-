import { useState } from 'react'

interface Props {
  nudge: string
}

export default function AiBudgetNudge({ nudge }: Props) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  return (
    <div className="bg-gradient-to-r from-[#0B4FD8] to-[#4F46E5] rounded-card p-4 mb-6 flex items-center justify-between text-white">
      <div className="flex items-center gap-3">
        <span className="text-xl">✦</span>
        <div>
          <div className="text-xs text-white/70 mb-0.5">ARIA — Your AI Finance Assistant</div>
          <p className="text-sm font-medium">{nudge}</p>
        </div>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-white/60 hover:text-white ml-4 flex-shrink-0"
      >
        ✕
      </button>
    </div>
  )
}
