/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f1f7f3',
          100: '#dfeee5',
          200: '#bfdccb',
          300: '#93c1a9',
          400: '#609f85',
          500: '#3f8267',
          600: '#2e6851',
          700: '#265441',
          800: '#1d4436',
          900: '#16372d',
          950: '#0b241d',
        },
        cream: '#F8F5EE',
        sand: '#EFE9DC',
        gold: {
          light: '#E4CD98',
          DEFAULT: '#C6A15B',
          dark: '#9C7A37',
        },
        charcoal: '#1C2320',
        muted: '#66706A',
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 20px 60px -30px rgba(11, 36, 29, 0.35)',
        card: '0 30px 80px -50px rgba(11, 36, 29, 0.55)',
        gold: '0 18px 40px -24px rgba(156, 122, 55, 0.6)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-700px 0' },
          '100%': { backgroundPosition: '700px 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.8s linear infinite',
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
