import api from './axios'

export interface Statement {
  id: string
  period: string
  openingBalance: number
  closingBalance: number
  transactionCount: number
  status: string
  pdfRef: string | null
}

export interface StatementRequest {
  id: string
  periodStart: string
  periodEnd: string
  status: string
  pdfRef: string | null
  requestedAt: string
}

export const statementApi = {
  getStatements: (currencyAccountId: string) =>
    api.get<{ statements: Statement[] }>('/api/v1/statements', {
      params: { currencyAccountId },
    }),

  downloadStatement: (id: string) =>
    api.get(`/api/v1/statements/${id}/download`, { responseType: 'blob' }),

  requestCustom: (payload: {
    currencyAccountId: string
    periodStart: string
    periodEnd: string
  }) => api.post<{ requestId: string; status: string }>('/api/v1/statements/request', payload),

  getRequests: () =>
    api.get<{ requests: StatementRequest[] }>('/api/v1/statements/requests'),
}
