import api from './axios'

export interface InsightResponse {
  spendingBreakdown: Record<string, number>
  recommendations: Array<{ title: string; body: string }>
  ariaNudge: string
  generatedAt: string
}

export interface Budget {
  id: string
  category: string
  limitAmount: number
  period: string
  currentSpend: number
}

export const insightApi = {
  getInsights: () =>
    api.get<InsightResponse>('/api/v1/insights'),

  refreshInsights: () =>
    api.post<{ message: string }>('/api/v1/insights/refresh'),

  getNudge: () =>
    api.get<{ nudge: string; generatedAt: string }>('/api/v1/insights/nudge'),

  getBudgets: () =>
    api.get<{ budgets: Budget[] }>('/api/v1/budgets'),

  upsertBudget: (payload: { category: string; limitAmount: number }) =>
    api.post<{ budgetId: string }>('/api/v1/budgets', payload),
}
