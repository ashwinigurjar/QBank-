import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0B4FD8',
        'primary-hover': '#0843b8',
        accent: '#F26522',
        success: '#00C48C',
        error: '#FF4D4D',
        warning: '#F5A623',
        surface: '#FFFFFF',
        background: '#F5F5F7',
        border: '#E5E7EB',
        text: '#111827',
        muted: '#6B7280',
      },
      fontFamily: {
        heading: ['Figtree', 'sans-serif'],
        body: ['Figtree', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        input: '8px',
        pill: '20px',
      },
    },
  },
  plugins: [],
}

export default config
