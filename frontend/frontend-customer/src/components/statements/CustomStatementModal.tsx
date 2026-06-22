import { useState } from 'react'
import Modal from '../ui/Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { statementApi } from '../../api/statementApi'
import { useMutation, useQueryClient } from '@tanstack/react-query'

interface Props {
  open: boolean
  onClose: () => void
  currencyAccountId: string
}

export default function CustomStatementModal({ open, onClose, currencyAccountId }: Props) {
  const [periodStart, setPeriodStart] = useState('')
  const [periodEnd, setPeriodEnd] = useState('')
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => statementApi.requestCustom({ currencyAccountId, periodStart, periodEnd }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['statement-requests'] })
      onClose()
    },
  })

  return (
    <Modal open={open} onClose={onClose} title="Request Custom Statement">
      <div className="space-y-4">
        <Input label="Period Start" type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} />
        <Input label="Period End" type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} />
        <p className="text-xs text-[#6B7280]">Your statement will be generated as a PDF within a few minutes.</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
          <Button
            onClick={() => mutation.mutate()}
            loading={mutation.isPending}
            disabled={!periodStart || !periodEnd}
            className="flex-1"
          >
            Request
          </Button>
        </div>
      </div>
    </Modal>
  )
}
