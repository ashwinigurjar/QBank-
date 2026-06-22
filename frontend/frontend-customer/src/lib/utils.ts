export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ')
}

export function formatCurrency(
  amount: number,
  currency = 'GBP',
  locale = 'en-GB'
) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function kycStatusVariant(status: string): 'success' | 'error' | 'warning' | 'info' | 'neutral' {
  switch (status) {
    case 'approved': return 'success'
    case 'rejected': return 'error'
    case 'action_required': return 'warning'
    case 'under_review': return 'info'
    default: return 'neutral'
  }
}

export function categoryColor(category: string): string {
  const colors: Record<string, string> = {
    Groceries: '#00C48C',
    Transport: '#0B4FD8',
    Dining: '#F26522',
    Shopping: '#8B5CF6',
    Bills: '#F5A623',
    Entertainment: '#EC4899',
    Healthcare: '#06B6D4',
    International: '#6366F1',
    Other: '#6B7280',
  }
  return colors[category] ?? '#6B7280'
}

export function toTitleCase(str: string) {
  return str
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
