import { useFxRates } from '../../hooks/useFxRates'
import Spinner from '../ui/Spinner'

interface Props {
  fromCurrency: string
  toCurrency: string
  amount: number
}

export default function FxLiveWidget({ fromCurrency, toCurrency, amount }: Props) {
  const { data, isLoading } = useFxRates()

  if (fromCurrency === toCurrency) return null
  if (isLoading) return <Spinner size="sm" />

  const rateKey = `${fromCurrency}_${toCurrency}`
  const rate = data?.rates[rateKey]

  if (!rate) return null

  const converted = amount * rate

  return (
    <div className="bg-[#EEF2FF] rounded-lg px-4 py-3 text-sm">
      <div className="flex justify-between items-center">
        <span className="text-[#6B7280]">FX Rate ({fromCurrency}/{toCurrency})</span>
        <span className="font-mono font-semibold text-[#0B4FD8]">{rate.toFixed(4)}</span>
      </div>
      <div className="flex justify-between items-center mt-1">
        <span className="text-[#6B7280]">You'll send</span>
        <span className="font-mono font-semibold text-[#111827]">{converted.toFixed(2)} {toCurrency}</span>
      </div>
      <p className="text-xs text-[#6B7280] mt-1">Rate updates every 10 seconds</p>
    </div>
  )
}
