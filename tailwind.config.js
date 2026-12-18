/** @type {import('tailwindcss').Config} */

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}'
  ],

  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Be Vietnam Pro"',
          'system-ui',
          'sans-serif'
        ],
      },

      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dce6f2',
          200: '#bccde4',
          300: '#8fadd1',
          400: '#5c88ba',
          500: '#3a6aa1',
          600: '#2b5286',
          700: '#24426c',
          800: '#1c3455',
          900: '#152740',
          950: '#0A1F44',
        },

        gold: {
          50: '#fdf9ec',
          100: '#faf0cf',
          200: '#f4e09e',
          300: '#edc962',
          400: '#e6b839',
          500: '#D4AF37',
          600: '#b8912c',
          700: '#936e26',
          800: '#7a5925',
          900: '#684a24',
          950: '#3d280f',
        },
      },

      keyframes: {
        'fade-up': {
          '0%': {
            opacity: '0',
            transform: 'translateY(16px)'
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)'
          },
        },

        'fade-in': {
          '0%': {
            opacity: '0'
          },
          '100%': {
            opacity: '1'
          },
        },

        'float': {
          '0%, 100%': {
            transform: 'translateY(0)'
          },
          '50%': {
            transform: 'translateY(-10px)'
          },
        },

        'pulse-soft': {
          '0%, 100%': {
            opacity: '1'
          },
          '50%': {
            opacity: '0.7'
          },
        },
      },

      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        'fade-in': 'fade-in 0.5s ease-out both',
        'float': 'float 4s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
      },
    },
  },

  plugins: [],
};