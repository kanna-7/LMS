/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bbdffc',
          300: '#7cc2fa',
          400: '#33a2f7',
          500: '#0a85ed',
          600: '#0066cc',
          700: '#0052a3',
          800: '#054685',
          900: '#0a3b6e',
          950: '#07254a',
        },
        dark: {
          50: '#f6f6f7',
          100: '#ececed',
          200: '#d5d5d6',
          300: '#aeb0b3',
          400: '#7d8084',
          500: '#626569',
          600: '#4d4f52',
          700: '#3e4042',
          800: '#2a2b2d',
          900: '#1b1b1f',
          950: '#121214',
        }
      },
      animation: {
        'scan': 'scan 3s linear infinite',
        'pulse-glow': 'pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        scan: {
          '0%, 100%': { top: '0%' },
          '50%': { top: '100%' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.3', filter: 'drop-shadow(0 0 5px rgba(10, 133, 237, 0.3))' },
          '50%': { opacity: '0.8', filter: 'drop-shadow(0 0 20px rgba(10, 133, 237, 0.7))' },
        }
      }
    },
  },
  plugins: [],
}
