interface Props {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes: Record<string, string> = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-10 h-10 border-3',
}

export default function Spinner({ size = 'md', className = '' }: Props) {
  return (
    <div
      className={`rounded-full border-[#4361EE] border-t-transparent animate-spin ${sizes[size]} ${className}`}
    />
  )
}
