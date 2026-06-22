import { QRCodeSVG } from 'qrcode.react'
import { formatCurrency } from '../../lib/utils'
import Badge from '../ui/Badge'

interface PaymentLink {
  id: string
  token: string
  url: string
  amount: number
  currency: string
  status: 'active' | 'paid' | 'expired' | 'cancelled'
  expiresAt: string
}

interface Props {
  link: PaymentLink
  onCancel: (id: string) => void
}

export default function PaymentLinkCard({ link, onCancel }: Props) {
  const copyUrl = () => {
    navigator.clipboard.writeText(link.url)
  }

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-4 flex gap-4">
      <div className="flex-shrink-0">
        <QRCodeSVG value={link.url} size={80} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-mono font-bold text-[#111827]">
            {formatCurrency(link.amount, link.currency)}
          </span>
          <Badge variant={link.status === 'active' ? 'success' : link.status === 'paid' ? 'info' : 'neutral'}>
            {link.status}
          </Badge>
        </div>
        <p className="text-xs text-[#6B7280] truncate mb-2">{link.url}</p>
        <div className="flex gap-2">
          <button
            onClick={copyUrl}
            className="text-xs text-[#0B4FD8] hover:underline"
          >
            Copy Link
          </button>
          {link.status === 'active' && (
            <button
              onClick={() => onCancel(link.id)}
              className="text-xs text-[#FF4D4D] hover:underline"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
