import api from './axios'

export interface SupportTicket {
  id: string
  ticketType: string
  priority: string
  status: string
  detail?: string
  createdAt: string
}

export const supportApi = {
  createTicket: (payload: { ticketType: string; detail: string; priority: string }) =>
    api.post<{ ticketId: string; status: string }>('/api/v1/support/tickets', payload),

  getTickets: () =>
    api.get<{ tickets: SupportTicket[] }>('/api/v1/support/tickets'),
}
