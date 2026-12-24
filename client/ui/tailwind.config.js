/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        qnex: {
          canvas: '#F8FAFC',
          surface: '#FFFFFF',
          subtle: '#F1F5F9',
          border: '#E2E8F0',
          'border-hover': '#CBD5E1',
          accent: '#4F46E5',
          'accent-hover': '#4338CA',
          'accent-soft': '#EEF2FF',
          sky: '#0EA5E9',
          emerald: '#059669',
          'emerald-soft': '#ECFDF5',
          amber: '#D97706',
          'amber-soft': '#FFFBEB',
          rose: '#E11D48',
          'rose-soft': '#FFF1F2',
          ink: '#0F172A',
          body: '#475569',
          muted: '#64748B',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -12px rgba(15, 23, 42, 0.08)',
        'card-hover': '0 1px 3px rgba(15, 23, 42, 0.05), 0 14px 32px -12px rgba(15, 23, 42, 0.12)',
        elevated: '0 20px 50px -20px rgba(15, 23, 42, 0.16), 0 2px 6px rgba(15, 23, 42, 0.04)',
        'accent-btn': '0 1px 2px rgba(79, 70, 229, 0.25), 0 6px 16px -6px rgba(79, 70, 229, 0.45)',
      },
    },
  },
  plugins: [],
};
