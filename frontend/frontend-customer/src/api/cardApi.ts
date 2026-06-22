import api from './axios'

export interface Card {
  id: string
  lastFour: string
  network: 'visa' | 'mastercard'
  cardType: 'virtual' | 'physical'
  status: 'active' | 'frozen' | 'cancelled'
  limits: {
    dailySpend: number
    singleTransaction: number
    atmWithdrawal: number
  }
}

export const cardApi = {
  getCards: () =>
    api.get<{ cards: Card[] }>('/api/v1/cards'),

  issueCard: (payload: { currencyAccountId: string; network: string }) =>
    api.post<{ cardId: string; lastFour: string }>('/api/v1/cards', payload),

  freezeCard: (id: string, frozen: boolean) =>
    api.put<{ status: string }>(`/api/v1/cards/${id}/freeze`, { frozen }),

  cancelCard: (id: string) =>
    api.put<{ status: string }>(`/api/v1/cards/${id}/cancel`),

  updateLimits: (
    id: string,
    limits: { dailySpend: number; singleTransaction: number; atmWithdrawal: number },
  ) => api.put<{ limits: Card['limits'] }>(`/api/v1/cards/${id}/limits`, limits),
}
