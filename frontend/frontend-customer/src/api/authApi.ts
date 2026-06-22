import api from './axios'

export interface RegisterPayload {
  firstName: string
  lastName: string
  email: string
  password: string
  phoneNumber: string
  dateOfBirth: string
  accountType: 'individual' | 'business'
  countryOfResidence: string
  nativeCurrency: 'GBP' | 'EUR' | 'USD'
}

export interface RegisterResponse {
  identityId: string
  accountId: string
  kycStatus: string
  message: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginMembership {
  accountId: string
  accountName: string
  accountType: string
  role: string
}

export interface LoginResponse {
  identityId: string
  requiresMfa: false
  memberships: LoginMembership[]
  selectedAccountId: string | null
  kycStatus: string
}

export interface LoginMfaRequiredResponse {
  requiresMfa: true
  tempToken: string
}

export interface MfaLoginPayload {
  tempToken: string
  totpCode: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  token: string
  newPassword: string
}

export interface OtpVerifyPayload {
  identityId: string
  otp: string
}

export const authApi = {
  register: (payload: RegisterPayload) =>
    api.post<RegisterResponse>('/api/v1/auth/register', payload),

  verifyEmailOtp: (payload: OtpVerifyPayload) =>
    api.post<{ verified: boolean }>('/api/v1/auth/verify-email-otp', payload),

  verifyPhoneOtp: (payload: OtpVerifyPayload) =>
    api.post<{ verified: boolean }>('/api/v1/auth/verify-phone-otp', payload),

  login: (payload: LoginPayload) =>
    api.post<LoginResponse | LoginMfaRequiredResponse>('/api/v1/auth/login', payload),

  loginMfa: (payload: MfaLoginPayload) =>
    api.post<LoginResponse>('/api/v1/auth/login/mfa', payload),

  logout: () =>
    api.post<{ message: string }>('/api/v1/auth/logout', {}),

  refresh: () =>
    api.post<void>('/api/v1/auth/refresh', {}),

  forgotPassword: (payload: ForgotPasswordPayload) =>
    api.post<{ message: string }>('/api/v1/auth/forgot-password', payload),

  resetPassword: (payload: ResetPasswordPayload) =>
    api.post<{ message: string }>('/api/v1/auth/reset-password', payload),

  inviteAccept: (payload: { token: string; password: string; phoneNumber: string }) =>
    api.post<{ message: string }>('/api/v1/auth/invite/accept', payload),
}
