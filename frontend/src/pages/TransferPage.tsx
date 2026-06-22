import { useState } from 'react'
import TransferForm from '../components/transfer/TransferForm'
import { useQuery } from '@tanstack/react-query'
import { accountsApi } from '../api/accountsApi'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'

export default function TransferPage() {
  const [successId, setSuccessId] = useState<string | null>(null)

  const { data: statusData } = useQuery({
    queryKey: ['transfer-status', successId],
    queryFn: () => accountsApi.getTransferStatus(successId!),
    enabled: !!successId,
    refetchInterval: (query) => {
      const status = (query.state.data as { status?: string } | undefined)?.status
      return status === 'pending' ? 3000 : false
    },
  })

  if (successId) {
    const status = (statusData as { status?: string })?.status ?? 'pending'
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-8 text-center">
          <div className="text-5xl mb-4">
            {status === 'completed' ? '✅' : status === 'failed' ? '❌' : '⏳'}
          </div>
          <h2 className="text-xl font-bold text-[#111827] mb-2">
            {status === 'completed'
              ? 'Transfer Complete'
              : status === 'failed'
              ? 'Transfer Failed'
              : 'Transfer Processing'}
          </h2>
          <p className="text-sm text-[#6B7280] mb-2">
            Reference: <span className="font-mono text-xs">{successId}</span>
          </p>
          <p className="text-xs text-[#9CA3AF] capitalize">Status: {status}</p>
          <div className="flex gap-3 mt-6 justify-center">
            <Button onClick={() => setSuccessId(null)}>New Transfer</Button>
            <Link to="/transactions">
              <Button variant="outline">View Transactions</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-[#111827] mb-6">Transfer Money</h1>
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-6">
        <TransferForm onSuccess={(id) => setSuccessId(id)} />
      </div>
    </div>
  )
}
