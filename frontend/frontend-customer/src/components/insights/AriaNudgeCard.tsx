interface Props {
  nudge: string
  generatedAt: string
}

export default function AriaNudgeCard({ nudge, generatedAt }: Props) {
  return (
    <div className="bg-gradient-to-r from-[#0B4FD8] to-[#4F46E5] rounded-card p-6 text-white mb-6">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl flex-shrink-0">
          ✦
        </div>
        <div>
          <div className="text-xs text-white/70 mb-1">ARIA — AI Finance Assistant</div>
          <p className="text-base font-medium leading-relaxed">{nudge}</p>
          <p className="text-xs text-white/50 mt-2">
            Generated {new Date(generatedAt).toLocaleDateString('en-GB')}
          </p>
        </div>
      </div>
    </div>
  )
}
