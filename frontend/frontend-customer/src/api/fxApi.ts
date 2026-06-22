import api from './axios'

export interface FxRates {
  rates: Record<string, number>
  cachedAt: string
  ttlSeconds: number
}

export interface FxConvertResponse {
  fxTransactionId: string
  rate: number
  fromAmount: number
  toAmount: number
  executedAt: string
}

export const fxApi = {
  getRates: () =>
    api.get<FxRates>('/api/v1/fx/rates'),

  convert: (payload: { fromCurrencyAccountId: string; toCurrencyAccountId: string; fromAmount: number }) =>
    api.post<FxConvertResponse>('/api/v1/fx/convert', payload),

  getHistory: (params: { page?: number; size?: number } = {}) =>
    api.get('/api/v1/fx/history', { params }),
}
