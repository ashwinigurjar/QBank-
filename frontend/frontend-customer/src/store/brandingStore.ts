import { create } from 'zustand'

interface BrandingState {
  primaryColor: string
  accentColor: string
  logoUrl: string | null
  displayName: string
  setBranding: (data: {
    primaryColor: string
    accentColor: string
    logoUrl: string | null
    displayName: string
  }) => void
}

export const useBrandingStore = create<BrandingState>()((set) => ({
  primaryColor: '#0B4FD8',
  accentColor: '#F26522',
  logoUrl: null,
  displayName: 'QBank',

  setBranding: (data) => {
    document.documentElement.style.setProperty('--color-primary', data.primaryColor)
    document.documentElement.style.setProperty('--color-accent', data.accentColor)
    set(data)
  },
}))
