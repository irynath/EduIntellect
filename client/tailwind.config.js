/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e3f2fd',
          100: '#bbdefb',
          200: '#90caf9',
          300: '#64b5f6',
          400: '#42a5f5',
          500: '#2196f3',
          600: '#1976d2',
          700: '#1565c0',
          800: '#125297',
          900: '#0d47a1',
        },
        success: '#4caf50',
        warning: '#ff9800',
        danger: '#f44336',
      },
    },
  },
  plugins: [],
}