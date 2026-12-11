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
      },
      colors: {
        qnex: {
          canvas: '#F4F7FB',
          surface: '#FFFFFF',
          subtle: '#F8FAFC',
          border: '#E2E8F0',
          blue: '#2B7DE9',
          'blue-deep': '#1D63DC',
          primary: '#3B82F6',
          'primary-hover': '#2563EB',
          tint: '#EFF6FF',
          coral: '#FB7185',
          mint: '#2DD4BF',
          'mint-soft': '#7AD7D0',
          indigo: '#6366F1',
          ink: '#0F172A',
          body: '#475569',
          muted: '#94A3B8',
        },
      },
      boxShadow: {
        card: '0 4px 20px -4px rgba(15, 23, 42, 0.05)',
        'card-hover': '0 10px 25px -5px rgba(59, 130, 246, 0.08)',
        'primary-btn': '0 4px 12px rgba(59, 130, 246, 0.25)',
        modal: '0 10px 30px -10px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};