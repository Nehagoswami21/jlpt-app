import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7ee',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
        },
        japanese: {
          red: '#e60012',
          blue: '#002868',
        }
      },
      fontFamily: {
        japanese: ['Noto Sans JP', 'sans-serif'],
      }
    },
  },
  plugins: [forms],
}