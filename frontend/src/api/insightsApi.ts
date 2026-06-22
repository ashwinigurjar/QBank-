import apiClient from './client'

export const insightsApi = {
  getInsights: async () => {
    const res = await apiClient.get('/api/customer/insights')
    return res.data
  },

  getBudgets: async () => {
    const res = await apiClient.get('/api/customer/budgets')
    return res.data
  },

  setBudget: async (payload: { category: string; limit: number }) => {
    const res = await apiClient.post('/api/customer/budgets', payload)
    return res.data
  },
}
