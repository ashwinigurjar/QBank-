import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost'

const api = axios.create({
  baseURL: `${BASE}/api`,
  withCredentials: false,
})

// Attach token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const { refreshToken, setTokens, logout } = useAuthStore.getState()
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${BASE}/api/auth/refresh`, {
            refreshToken,
          })
          setTokens(data.accessToken, data.refreshToken)
          original.headers.Authorization = `Bearer ${data.accessToken}`
          return api(original)
        } catch {
          logout()
        }
      } else {
        logout()
      }
    }
    return Promise.reject(error)
  }
)

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (body: {
    email: string
    password: string
    fullName: string
    phone: string
  }) => api.post('/auth/register', body),

  login: (body: { email: string; password: string }) =>
    api.post('/auth/login', body),

  verifyOtp: (body: { userId: string; otp: string; purpose: string }) =>
    api.post('/auth/verify-otp', body),

  resendOtp: (body: { userId: string; purpose: string }) =>
    api.post('/auth/resend-otp', body),

  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),

  getProfile: () => api.get('/auth/me'),

  updateProfile: (body: { fullName?: string; phone?: string }) =>
    api.patch('/auth/me', body),

  changePassword: (body: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }) => api.post('/auth/change-password', body),

  updateNotifications: (body: Record<string, boolean>) =>
    api.patch('/auth/notifications', body),

  initiateKyc: () => api.post('/kyc/initiate'),
}

// ── Wallet ───────────────────────────────────────────────────────────────────
export const walletApi = {
  getWallet: () => api.get('/wallet'),
  deposit: (body: { amount: number; method: string; currency?: string }) =>
    api.post('/wallet/deposit', body),
  getExchangeRates: () => api.get('/wallet/exchange-rates'),
  exchange: (body: {
    fromCurrency: string
    toCurrency: string
    amount: number
  }) => api.post('/wallet/exchange', body),
}

// ── Transactions ─────────────────────────────────────────────────────────────
export const transactionApi = {
  getTransactions: (params?: {
    page?: number
    limit?: number
    type?: string
    status?: string
    category?: string
    startDate?: string
    endDate?: string
    search?: string
  }) => api.get('/transactions', { params }),

  getTransaction: (id: string) => api.get(`/transactions/${id}`),

  transfer: (body: {
    toIdentifier: string
    amount: number
    currency?: string
    description?: string
    transferType?: string
  }) => api.post('/transactions/transfer', body),

  exportCsv: (params?: Record<string, string>) =>
    api.get('/transactions/export', { params, responseType: 'blob' }),
}

// ── Cards ─────────────────────────────────────────────────────────────────────
export const cardApi = {
  getCards: () => api.get('/cards'),
  createCard: (body: {
    nickname: string
    cardType: string
    spendingLimit?: number
  }) => api.post('/cards', body),
  freezeCard: (id: string, freeze: boolean) =>
    api.patch(`/cards/${id}/freeze`, { freeze }),
  updateLimit: (id: string, limit: number) =>
    api.patch(`/cards/${id}/limit`, { spendingLimit: limit }),
  deleteCard: (id: string) => api.delete(`/cards/${id}`),
}

// ── Insights ──────────────────────────────────────────────────────────────────
export const insightApi = {
  getInsights: () => api.get('/insights'),
  refreshInsights: () => api.post('/insights/refresh'),
  getBudgets: () => api.get('/insights/budgets'),
  upsertBudget: (body: { category: string; limitAmount: number }) =>
    api.post('/insights/budgets', body),
  deleteBudget: (id: string) => api.delete(`/insights/budgets/${id}`),
}

export default api
