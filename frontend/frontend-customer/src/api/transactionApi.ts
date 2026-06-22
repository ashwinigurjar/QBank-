import api from './axios'

export interface Transaction {
  id: string
  direction: 'credit' | 'debit'
  amount: number
  category: string | null
  paymentRail: string | null
  status: string
  createdAt: string
  description?: string
}

export interface PagedTransactions {
  content: Transaction[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface TransactionFilters {
  currencyAccountId?: string
  category?: string
  dateFrom?: string
  dateTo?: string
  search?: string
  direction?: 'credit' | 'debit'
  page?: number
  size?: number
}

export const transactionApi = {
  getTransactions: (filters: TransactionFilters = {}) =>
    api.get<PagedTransactions>('/api/v1/transactions', { params: filters }),

  getRecent: () =>
    api.get<{ transactions: Transaction[] }>('/api/v1/transactions/recent'),
}
