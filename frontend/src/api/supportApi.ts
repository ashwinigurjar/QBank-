import apiClient from './client'

interface SupportTicketPayload {
  subject: string
  message: string
}

export const supportApi = {
  submitTicket: async (payload: SupportTicketPayload) => {
    const res = await apiClient.post('/api/customer/support/tickets', payload)
    return res.data
  },
}
