import { useFxRates } from '../../hooks/useFxRates'
import { format } from 'date-fns'
import Spinner from '../ui/Spinner'

export default function FxRateDisplay() {
  const { data, isLoading } = useFxRates()

  if (isLoading) return <div className="flex justify-center p-4"><Spinner /></div>
  if (!data) return null

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-[#111827]">Live Exchange Rates</h3>
        <span className="text-xs text-[#6B7280]">
          Updated {format(new Date(data.cachedAt), 'HH:mm:ss')}
        </span>
      </div>
      <div className="space-y-3">
        {Object.entries(data.rates).map(([pair, rate]) => {
          const [from, to] = pair.split('_')
          return (
            <div key={pair} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-[#111827] font-medium">{from}</span>
                <span className="text-xs text-[#6B7280]">→</span>
                <span className="text-sm text-[#111827] font-medium">{to}</span>
              </div>
              <span className="font-mono text-sm font-semibold text-[#0B4FD8]">{rate.toFixed(4)}</span>
            </div>
          )
        })}
      </div>
      <p className="text-xs text-[#6B7280] mt-3">Rates refresh every {data.ttlSeconds}s</p>
    </div>
  )
}
