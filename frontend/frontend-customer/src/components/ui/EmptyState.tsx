interface Props {
  title: string
  description?: string
  icon?: string
  action?: {
    label: string
    onClick: () => void
  }
}

export default function EmptyState({ title, description, icon = '📭', action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-base font-semibold text-[#111827] mb-2">{title}</h3>
      {description && <p className="text-sm text-[#6B7280] max-w-sm">{description}</p>}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 px-4 py-2 bg-[#0B4FD8] text-white text-sm rounded-lg hover:bg-[#0843b8] transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
