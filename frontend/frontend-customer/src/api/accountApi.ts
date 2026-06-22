import api from './axios'

export interface CurrencyAccountResponse {
  id: string
  currency: string
  balance: number
  status: string
  isPrimary: boolean
  identifiers: Record<string, string>
}

export interface AccountResponse {
  id: string
  customerId: string
  accountType: 'individual' | 'business'
  status: string
  nativeCurrency: string
}

export interface MeResponse {
  account: AccountResponse
  currencyAccounts: CurrencyAccountResponse[]
}

export interface MembershipResponse {
  accountId: string
  accountName: string
  role: string
  accountType: string
}

export const accountApi = {
  getMe: () =>
    api.get<MeResponse>('/api/v1/accounts/me'),

  getMemberships: () =>
    api.get<{ memberships: MembershipResponse[] }>('/api/v1/accounts/me/memberships'),

  switchAccount: (accountId: string) =>
    api.post<MeResponse>('/api/v1/accounts/switch', { accountId }),

  requestCurrency: (requestedCurrency: string, reason: string) =>
    api.post<{ requestId: string; status: string }>('/api/v1/accounts/request-currency', {
      requestedCurrency,
      reason,
    }),

  getRequests: () =>
    api.get<{ requests: Array<{ id: string; requestedCurrency: string; status: string; requestedAt: string }> }>(
      '/api/v1/accounts/requests',
    ),
}
