/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf8f3',
          100: '#f9ead9',
          200: '#f2d4b0',
          300: '#e8b67d',
          400: '#dc9249',
          500: '#d17a2e',
          600: '#b86124',
          700: '#984a20',
          800: '#7b3c20',
          900: '#65331d',
        },
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
