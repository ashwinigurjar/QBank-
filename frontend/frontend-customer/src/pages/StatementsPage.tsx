import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { statementApi } from '../api/statementApi'
import { accountApi } from '../api/accountApi'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'

export default function StatementsPage() {
  const [selectedAccountId, setSelectedAccountId] = useState('')
  const [showRequest, setShowRequest] = useState(false)
  const [dateRange, setDateRange] = useState({ start: '', end: '' })

  const { data: accountData, isLoading: accountLoading } = useQuery({
    queryKey: ['account-me'],
    queryFn: async () => {
      const res = await accountApi.getMe()
      return res.data
    },
    onSuccess: (data) => {
      if (!selectedAccountId && data.currencyAccounts.length > 0) {
        setSelectedAccountId(data.currencyAccounts[0].id)
      }
    },
  } as Parameters<typeof useQuery>[0])

  const { data: statements, isLoading: statementsLoading } = useQuery({
    queryKey: ['statements', selectedAccountId],
    queryFn: async () => {
      const res = await statementApi.getStatements(selectedAccountId)
      return res.data.statements
    },
    enabled: !!selectedAccountId,
  })

  const requestMutation = useMutation({
    mutationFn: () =>
      statementApi.requestCustom({
        currencyAccountId: selectedAccountId,
        periodStart: dateRange.start,
        periodEnd: dateRange.end,
      }),
    onSuccess: () => setShowRequest(false),
  })

  const handleDownload = async (id: string) => {
    const res = await statementApi.downloadStatement(id)
    const url = URL.createObjectURL(res.data as unknown as Blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `statement-${id}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (accountLoading) return <div className="flex justify-center py-16"><Spinner /></div>

  const accounts = accountData?.currencyAccounts.filter((ca) => ca.status === 'active') ?? []

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-[#111827]">Statements</h1>
        <Button onClick={() => setShowRequest(true)} disabled={!selectedAccountId}>
          Request Custom
        </Button>
      </div>

      {/* Account tabs */}
      <div className="flex gap-2 mb-6">
        {accounts.map((ca) => (
          <button
            key={ca.id}
            onClick={() => setSelectedAccountId(ca.id)}
            className={`px-4 py-2 rounded-pill text-sm transition-colors ${
              selectedAccountId === ca.id
                ? 'bg-[#0B4FD8] text-white'
                : 'bg-white border border-[#E5E7EB] text-[#6B7280] hover:border-[#0B4FD8]/40'
            }`}
          >
            {ca.currency}
          </button>
        ))}
      </div>

      {statementsLoading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : !statements?.length ? (
        <div className="bg-white rounded-card border border-[#E5E7EB] p-8 text-center">
          <p className="text-sm text-[#6B7280]">No statements available for this account.</p>
        </div>
      ) : (
        <div className="bg-white rounded-card border border-[#E5E7EB] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB]">
              <tr>
                <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Period</th>
                <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Opening Balance</th>
                <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Closing Balance</th>
                <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Transactions</th>
                <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Status</th>
                <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {statements.map((stmt) => (
                <tr key={stmt.id} className="hover:bg-[#F5F5F7]">
                  <td className="py-3 px-4 font-mono">{stmt.period}</td>
                  <td className="py-3 px-4 font-mono">£{stmt.openingBalance.toFixed(2)}</td>
                  <td className="py-3 px-4 font-mono">£{stmt.closingBalance.toFixed(2)}</td>
                  <td className="py-3 px-4">{stmt.transactionCount}</td>
                  <td className="py-3 px-4">
                    <Badge variant={stmt.status === 'closed' ? 'neutral' : 'info'}>{stmt.status}</Badge>
                  </td>
                  <td className="py-3 px-4">
                    {stmt.pdfRef ? (
                      <button
                        onClick={() => handleDownload(stmt.id)}
                        className="text-[#0B4FD8] text-xs hover:underline"
                      >
                        Download PDF
                      </button>
                    ) : (
                      <span className="text-xs text-[#6B7280]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showRequest} onClose={() => setShowRequest(false)} title="Request Custom Statement">
        <div className="space-y-4 mb-6">
          <Input
            label="Start Date"
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange((d) => ({ ...d, start: e.target.value }))}
          />
          <Input
            label="End Date"
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange((d) => ({ ...d, end: e.target.value }))}
          />
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => setShowRequest(false)} className="flex-1">Cancel</Button>
          <Button
            loading={requestMutation.isPending}
            onClick={() => requestMutation.mutate()}
            disabled={!dateRange.start || !dateRange.end}
            className="flex-1"
          >
            Request
          </Button>
        </div>
      </Modal>
    </div>
  )
}
