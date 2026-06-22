import apiClient from './client'

export const accountsApi = {
  getAccounts: async () => {
    const res = await apiClient.get('/api/customer/accounts')
    return res.data
  },

  getAccount: async (id: string) => {
    const res = await apiClient.get(`/api/customer/accounts/${id}`)
    return res.data
  },

  initiateTransfer: async (payload: {
    fromAccountId: string
    toAccountId?: string
    toIban?: string
    amount: number
    description?: string
  }) => {
    const res = await apiClient.post('/api/customer/transfers', payload)
    return res.data
  },

  getTransferStatus: async (transferId: string) => {
    const res = await apiClient.get(`/api/customer/transfers/${transferId}`)
    return res.data
  },
}
