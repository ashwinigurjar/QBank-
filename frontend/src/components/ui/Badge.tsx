interface BadgeProps {
  label: string
  color?: 'green' | 'red' | 'yellow' | 'blue' | 'purple' | 'gray'
}

const colorMap = {
  green: 'bg-green-100 text-green-700',
  red: 'bg-red-100 text-red-700',
  yellow: 'bg-[#FEF3C7] text-[#D97706]',
  blue: 'bg-blue-100 text-blue-700',
  purple: 'bg-[#EEF2FF] text-[#6366F1]',
  gray: 'bg-[#F3F4F6] text-[#6B7280]',
}

export default function Badge({ label, color = 'gray' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colorMap[color]}`}>
      {label}
    </span>
  )
}
