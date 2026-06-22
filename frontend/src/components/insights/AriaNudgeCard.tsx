import { Sparkles } from 'lucide-react'

interface Props {
  nudge: string
  generatedAt?: string
}

export default function AriaNudgeCard({ nudge, generatedAt }: Props) {
  return (
    <div className="relative overflow-hidden rounded-[12px] bg-gradient-to-br from-[#4361EE] to-[#7B91F5] p-6 text-white">
      <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10" />
      <div className="absolute -bottom-4 -left-4 w-20 h-20 rounded-full bg-white/5" />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={18} className="text-yellow-300" />
          <span className="text-sm font-semibold tracking-wide uppercase opacity-90">
            ARIA — AI Insight
          </span>
        </div>
        <p className="text-base leading-relaxed font-medium">{nudge}</p>
        {generatedAt && (
          <p className="mt-3 text-xs opacity-60">
            Generated {new Date(generatedAt).toLocaleDateString('en-KE', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        )}
      </div>
    </div>
  )
}
