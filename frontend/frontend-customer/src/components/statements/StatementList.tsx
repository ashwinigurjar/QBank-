import { Download, FileText } from 'lucide-react'
import { statementApi } from '../../api/statementApi'
import Button from '../ui/Button'

interface Statement {
  id: string
  period: string
  openingBalance: number
  closingBalance: number
  transactionCount: number
  status: string
  pdfRef?: string
}

interface Props {
  statements: Statement[]
}

export default function StatementList({ statements }: Props) {
  const handleDownload = async (id: string) => {
    const res = await statementApi.downloadStatement(id)
    const blob = new Blob([res.data as BlobPart], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `statement-${id}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (statements.length === 0) {
    return <p className="text-sm text-[#6B7280] text-center py-8">No statements available.</p>
  }

  return (
    <div className="divide-y divide-[#E5E7EB]">
      {statements.map((s) => (
        <div key={s.id} className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#EEF2FF] flex items-center justify-center">
              <FileText size={16} className="text-[#0B4FD8]" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#111827]">{s.period}</p>
              <p className="text-xs text-[#6B7280]">{s.transactionCount} transactions · Closing: £{s.closingBalance.toFixed(2)}</p>
            </div>
          </div>
          {s.pdfRef && (
            <Button variant="ghost" size="sm" onClick={() => handleDownload(s.id)}>
              <Download size={14} />
              Download
            </Button>
          )}
        </div>
      ))}
    </div>
  )
}
