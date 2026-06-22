import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { paymentApi } from '../../api/paymentApi'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

export default function StandingOrderList() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['standing-orders'],
    queryFn: async () => {
      const res = await paymentApi.getStandingOrders()
      return res.data.standingOrders
    },
  })

  const pauseMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      paymentApi.updateStandingOrder(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['standing-orders'] }),
  })

  if (isLoading) return <p className="text-sm text-[#6B7280]">Loading standing orders…</p>
  if (!data?.length) return <p className="text-sm text-[#6B7280]">No standing orders set up.</p>

  return (
    <div className="space-y-3">
      {data.map((so) => (
        <div key={so.id} className="bg-white rounded-card border border-[#E5E7EB] p-4 flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-[#111827]">£{so.amount.toFixed(2)} / {so.frequency}</div>
            <div className="text-xs text-[#6B7280] mt-0.5">
              Next: {new Date(so.nextExecutionAt).toLocaleDateString('en-GB')}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={so.status === 'active' ? 'success' : so.status === 'paused' ? 'warning' : 'neutral'}>
              {so.status}
            </Badge>
            {so.status === 'active' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => pauseMutation.mutate({ id: so.id, status: 'paused' })}
              >
                Pause
              </Button>
            )}
            {so.status === 'paused' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => pauseMutation.mutate({ id: so.id, status: 'active' })}
              >
                Resume
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
