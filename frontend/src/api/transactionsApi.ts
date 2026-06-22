import apiClient from './client'

interface TransactionFilters {
  page?: number
  limit?: number
  type?: string
  startDate?: string
  endDate?: string
  search?: string
}

export const transactionsApi = {
  getTransactions: async (filters: TransactionFilters = {}) => {
    const params = new URLSearchParams()
    if (filters.page) params.set('page', String(filters.page))
    if (filters.limit) params.set('limit', String(filters.limit))
    if (filters.type) params.set('type', filters.type)
    if (filters.startDate) params.set('startDate', filters.startDate)
    if (filters.endDate) params.set('endDate', filters.endDate)
    if (filters.search) params.set('search', filters.search)
    const res = await apiClient.get(`/api/customer/transactions?${params.toString()}`)
    return res.data
  },

  getTransaction: async (id: string) => {
    const res = await apiClient.get(`/api/customer/transactions/${id}`)
    return res.data
  },

  exportTransactions: async (filters: TransactionFilters = {}) => {
    const params = new URLSearchParams()
    if (filters.startDate) params.set('startDate', filters.startDate)
    if (filters.endDate) params.set('endDate', filters.endDate)
    if (filters.type) params.set('type', filters.type)
    const res = await apiClient.get(`/api/customer/transactions/export?${params.toString()}`, {
      responseType: 'blob',
    })
    return res.data as Blob
  },
}
