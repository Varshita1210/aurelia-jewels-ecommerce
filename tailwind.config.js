/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FFFDF9',
          100: '#FAF7F2',
          200: '#F5F0EB',
          300: '#EBE3D8',
          400: '#D9CEBD',
        },
        champagne: {
          50: '#FAF6EF',
          100: '#F3E8D7',
          200: '#E5D0B1',
          300: '#D4AF37',
          400: '#C5A880',
          500: '#B89762',
          600: '#9B7A46',
          700: '#7C6033',
          800: '#5E4824',
          900: '#413217',
        },
        charcoal: {
          50: '#F6F6F6',
          100: '#E7E7E7',
          200: '#D1D1D1',
          300: '#B0B0B0',
          400: '#888888',
          500: '#666666',
          600: '#444444',
          700: '#2C2A29',
          800: '#1C1917',
          900: '#110F0E',
        },
        beige: {
          50: '#FDFBF7',
          100: '#F7F3EC',
          200: '#EFE7DC',
          300: '#E0D4C3',
          400: '#C8B69E',
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'luxury': '0 10px 30px -10px rgba(28, 25, 23, 0.08)',
        'luxury-lg': '0 20px 40px -15px rgba(28, 25, 23, 0.12)',
        'champagne-glow': '0 0 20px rgba(197, 168, 128, 0.25)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'shimmer': 'shimmer 2s infinite linear',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
