import api from './axios'

export interface KycStatusResponse {
  status: string
  customerFacingStatus: string
  adminNote: string | null
  reference: string
}

export interface KycParseResponse {
  stages: string[]
  parsedData: {
    firstName: string
    lastName: string
    dateOfBirth: string
    addressLine1: string
    city: string
    postcode: string
    country: string
  }
  selfieMatchScore: number
  selfieMatchPassed: boolean
}

export const kycApi = {
  getStatus: () =>
    api.get<KycStatusResponse>('/api/v1/onboarding/kyc/status'),

  uploadDocument: (file: File, documentType: string, applicationId: string) => {
    const form = new FormData()
    form.append('file', file)
    form.append('documentType', documentType)
    form.append('applicationId', applicationId)
    return api.post<{ documentId: string; fileRef: string }>('/api/v1/onboarding/kyc/documents', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  submit: (payload: { applicationData: Record<string, unknown>; documentRefs: string[] }) =>
    api.post<{ applicationId: string; reference: string; status: string }>(
      '/api/v1/onboarding/kyc/submit',
      payload,
    ),

  aiParse: (documentId: string, selfieDocumentId: string) =>
    api.post<KycParseResponse>('/api/v1/onboarding/kyc/ai-parse', {
      documentId,
      selfieDocumentId,
    }),

  resubmit: (file: File, documentType: string, message?: string) => {
    const form = new FormData()
    form.append('file', file)
    form.append('documentType', documentType)
    if (message) form.append('message', message)
    return api.post<{ status: string }>('/api/v1/onboarding/kyc/resubmit', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}
