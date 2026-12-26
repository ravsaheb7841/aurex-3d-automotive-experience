/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        carbon: {
          950: '#07080a',
          900: '#0d0f12',
          850: '#13161a',
          800: '#1a1e23',
          700: '#252b31',
          600: '#343b43',
          500: '#4b535b',
        },
        graphite: {
          400: '#69727a',
          300: '#99a1a8',
          200: '#bbc1c5',
          100: '#dde0e1',
        },
        silver: {
          DEFAULT: '#eef0ed',
          dim: '#cfd4ce',
          bright: '#fffdf7',
        },
        racing: {
          DEFAULT: '#bd8a45',
          dark: '#80562a',
          bright: '#e0b76f',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        serif: ['"Libre Baskerville"', 'serif'],
        sans: ['Montserrat', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.35em',
        huge: '0.5em',
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) both',
        'slow-zoom': 'slowZoom 14s ease-out both',
        'line-grow': 'lineGrow 1.4s cubic-bezier(0.16, 1, 0.3, 1) both',
        ticker: 'ticker 32s linear infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(36px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slowZoom: {
          '0%': { transform: 'scale(1.12)' },
          '100%': { transform: 'scale(1)' },
        },
        lineGrow: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
