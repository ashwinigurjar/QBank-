import api from './axios'

export interface PaymentIntentPayload {
  fromCurrencyAccountId: string
  savedPayeeId?: string | null
  recipientDetails?: {
    displayName: string
    currency: string
    bankIdentifiers: Record<string, string>
  }
  amount: number
  recipientCurrency: string
  reference?: string
  paymentRail: string
}

export interface PaymentIntentResponse {
  intentId: string
  fxRate: number
  convertedAmount: number
  fee: number
  estimatedSettlement: string
}

export interface PaymentConfirmPayload {
  intentId: string
  totpCode?: string | null
}

export interface PaymentConfirmResponse {
  paymentId: string
  status: string
  reference: string
}

export interface SavedPayee {
  id: string
  displayName: string
  currency: string
  bankIdentifiers: Record<string, string>
  isDeleted: boolean
}

export interface StandingOrder {
  id: string
  savedPayeeId: string
  amount: number
  frequency: string
  nextExecutionAt: string
  status: string
}

export interface PaymentLink {
  id: string
  token: string
  amount: number
  currency: string
  expiresAt: string
  status: string
}

export const paymentApi = {
  createIntent: (payload: PaymentIntentPayload) =>
    api.post<PaymentIntentResponse>('/api/v1/payments/intent', payload),

  confirm: (payload: PaymentConfirmPayload) =>
    api.post<PaymentConfirmResponse>('/api/v1/payments/confirm', payload),

  getPayments: (params: { page?: number; size?: number } = {}) =>
    api.get('/api/v1/payments', { params }),

  scanReference: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post<{ extractedReference: string; confidence: number }>(
      '/api/v1/payments/ai-scan-reference',
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    )
  },

  getPayees: () =>
    api.get<{ payees: SavedPayee[] }>('/api/v1/payees'),

  createPayee: (payload: { displayName: string; currency: string; bankIdentifiers: Record<string, string> }) =>
    api.post<{ payeeId: string }>('/api/v1/payees', payload),

  updatePayee: (id: string, payload: { displayName: string; bankIdentifiers: Record<string, string> }) =>
    api.put<{ payee: SavedPayee }>(`/api/v1/payees/${id}`, payload),

  deletePayee: (id: string) =>
    api.delete<{ message: string }>(`/api/v1/payees/${id}`),

  getStandingOrders: () =>
    api.get<{ standingOrders: StandingOrder[] }>('/api/v1/standing-orders'),

  createStandingOrder: (payload: {
    currencyAccountId: string
    savedPayeeId: string
    amount: number
    frequency: string
    startDate: string
  }) => api.post<{ standingOrderId: string }>('/api/v1/standing-orders', payload),

  updateStandingOrder: (id: string, payload: { status?: string; amount?: number }) =>
    api.put<{ standingOrder: StandingOrder }>(`/api/v1/standing-orders/${id}`, payload),

  getPaymentLinks: () =>
    api.get<{ links: PaymentLink[] }>('/api/v1/payment-links'),

  createPaymentLink: (payload: { amount: number; currency: string; description: string; expiresInDays: number }) =>
    api.post<{ linkId: string; token: string; url: string }>('/api/v1/payment-links', payload),

  cancelPaymentLink: (id: string) =>
    api.put<{ status: string }>(`/api/v1/payment-links/${id}/cancel`),
}
