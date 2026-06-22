import { useNavigate } from 'react-router-dom'
import Button from '../ui/Button'
import type { PaymentData } from './PaySomeoneWizard'
import { formatCurrency } from '../../lib/utils'

interface Props {
  data: PaymentData
}

export default function PayStep6Success({ data }: Props) {
  const navigate = useNavigate()

  return (
    <div className="text-center space-y-5 bg-white rounded-[12px] border border-[#E5E7EB] p-8">
      <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto">
        <span className="text-[#00C48C] text-3xl">✓</span>
      </div>
      <div>
        <h2 className="text-xl font-bold text-[#111827] font-heading">Payment Sent!</h2>
        <p className="text-sm text-[#6B7280] mt-1">
          {formatCurrency(data.amount, data.fromCurrency)} sent to {data.recipientDetails?.displayName}
        </p>
        {data.paymentReference && (
          <p className="text-xs font-mono text-[#6B7280] mt-2">
            Ref: {data.paymentReference}
          </p>
        )}
      </div>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => navigate('/activity')} className="flex-1">
          View Activity
        </Button>
        <Button onClick={() => navigate('/payments')} className="flex-1">
          New Payment
        </Button>
      </div>
    </div>
  )
}
