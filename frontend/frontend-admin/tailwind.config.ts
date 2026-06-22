import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1a3c6e',
        'primary-hover': '#162f59',
        'admin-blue': '#2563eb',
        'blue-tint': '#f0f4ff',
        'content-bg': '#f8fafc',
        'card-bg': '#ffffff',
        'admin-border': '#d1d9f0',
        'text-primary': '#1e293b',
        'text-secondary': '#64748b',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
