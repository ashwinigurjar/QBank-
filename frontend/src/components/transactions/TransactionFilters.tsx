import { useState } from 'react'
import Input from '../ui/Input'
import Button from '../ui/Button'

interface Filters {
  search: string
  type: string
  startDate: string
  endDate: string
}

interface Props {
  filters: Filters
  onChange: (filters: Filters) => void
}

export default function TransactionFilters({ filters, onChange }: Props) {
  const [local, setLocal] = useState<Filters>(filters)

  const apply = () => onChange(local)
  const reset = () => {
    const empty: Filters = { search: '', type: '', startDate: '', endDate: '' }
    setLocal(empty)
    onChange(empty)
  }

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Input
          placeholder="Search transactions…"
          value={local.search}
          onChange={(e) => setLocal({ ...local, search: e.target.value })}
        />
        <select
          value={local.type}
          onChange={(e) => setLocal({ ...local, type: e.target.value })}
          className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
        >
          <option value="">All types</option>
          <option value="credit">Credit</option>
          <option value="debit">Debit</option>
        </select>
        <Input
          type="date"
          value={local.startDate}
          onChange={(e) => setLocal({ ...local, startDate: e.target.value })}
        />
        <Input
          type="date"
          value={local.endDate}
          onChange={(e) => setLocal({ ...local, endDate: e.target.value })}
        />
      </div>
      <div className="flex gap-2 mt-3 justify-end">
        <Button variant="outline" size="sm" onClick={reset}>
          Reset
        </Button>
        <Button size="sm" onClick={apply}>
          Apply
        </Button>
      </div>
    </div>
  )
}
