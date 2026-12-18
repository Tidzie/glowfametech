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
          50: '#FBF8EF',
          100: '#F6EFCF',
          200: '#ECDC9C',
          300: '#DFC265',
          400: '#D2A83A',
          500: '#B98B22', // Primary G.Empire Gold
          600: '#946B18',
          700: '#724F15',
          800: '#5A3D16',
          900: '#483115',
          950: '#281908',
        },
        ecosystem: {
          dark: '#080C14',
          card: '#0F1626',
          cardHover: '#162035',
          border: 'rgba(255, 255, 255, 0.08)',
          accent: '#6366F1',
          gold: '#D4AF37',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow-gold': '0 0 25px -5px rgba(212, 175, 55, 0.3)',
        'glow-indigo': '0 0 25px -5px rgba(99, 102, 241, 0.3)',
      }
    },
  },
  plugins: [],
}
