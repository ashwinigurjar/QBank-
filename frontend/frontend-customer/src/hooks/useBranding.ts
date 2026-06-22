import { useEffect } from 'react'
import { useBrandingStore } from '../store/brandingStore'

export function useBranding() {
  const { primaryColor, accentColor } = useBrandingStore()

  useEffect(() => {
    document.documentElement.style.setProperty('--color-primary', primaryColor)
    document.documentElement.style.setProperty('--color-accent', accentColor)
  }, [primaryColor, accentColor])
}
