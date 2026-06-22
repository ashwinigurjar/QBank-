import { useState } from 'react'
import type { Card } from '../../api/cardApi'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'

interface Props {
  card: Card
  open: boolean
  onClose: () => void
  onSave: (limits: Card['limits']) => Promise<void>
}

export default function CardLimitsModal({ card, open, onClose, onSave }: Props) {
  const [limits, setLimits] = useState({ ...card.limits })
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    setLoading(true)
    try {
      await onSave(limits)
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit Card Limits">
      <div className="space-y-4 mb-6">
        <Input
          label="Daily Spend Limit (£)"
          type="number"
          value={limits.dailySpend}
          onChange={(e) => setLimits((l) => ({ ...l, dailySpend: parseFloat(e.target.value) }))}
        />
        <Input
          label="Single Transaction Limit (£)"
          type="number"
          value={limits.singleTransaction}
          onChange={(e) => setLimits((l) => ({ ...l, singleTransaction: parseFloat(e.target.value) }))}
        />
        <Input
          label="ATM Withdrawal Limit (£)"
          type="number"
          value={limits.atmWithdrawal}
          onChange={(e) => setLimits((l) => ({ ...l, atmWithdrawal: parseFloat(e.target.value) }))}
        />
      </div>
      <div className="flex gap-3">
        <Button variant="ghost" onClick={onClose} className="flex-1">Cancel</Button>
        <Button loading={loading} onClick={handleSave} className="flex-1">Save Limits</Button>
      </div>
    </Modal>
  )
}
