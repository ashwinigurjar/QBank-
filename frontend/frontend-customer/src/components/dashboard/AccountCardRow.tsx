import { useNavigate } from 'react-router-dom'
import type { CurrencyAccountResponse } from '../../api/accountApi'
import CurrencyAccountCard from './CurrencyAccountCard'

interface Props {
  currencyAccounts: CurrencyAccountResponse[]
}

export default function AccountCardRow({ currencyAccounts }: Props) {
  const navigate = useNavigate()

  // Show up to 3, add "Request Currency" placeholder if < 3
  const currencies = ['GBP', 'EUR', 'USD']
  const requestable = currencies.filter(
    (c) => !currencyAccounts.find((a) => a.currency === c && a.status !== 'closed'),
  )

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      {currencyAccounts
        .filter((a) => a.status !== 'closed')
        .map((account) => (
          <CurrencyAccountCard key={account.id} account={account} />
        ))}

      {requestable.slice(0, 3 - currencyAccounts.length).map((currency) => (
        <div
          key={currency}
          onClick={() => navigate('/exchange')}
          className="rounded-card border-2 border-dashed border-[#E5E7EB] p-5 flex flex-col justify-between min-h-[140px] cursor-pointer hover:border-[#0B4FD8]/40 transition-colors"
        >
          <div className="text-2xl">
            {currency === 'GBP' ? '🇬🇧' : currency === 'EUR' ? '🇪🇺' : '🇺🇸'}
          </div>
          <div>
            <div className="text-sm font-medium text-[#6B7280]">{currency} Account</div>
            <div className="text-xs text-[#0B4FD8] mt-0.5">+ Request currency</div>
          </div>
        </div>
      ))}
    </div>
  )
}
