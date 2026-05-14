/** @type {import('tailwindcss').Config} */
import defaultTheme from 'tailwindcss/defaultTheme'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'neuro-dark': '#0D0F12',    // Noir profond, plus riche
        'neuro-bg': '#111317',      // Fond légèrement plus clair
        'neuro-panel': '#1A1D23',   // Couleur de panneau solide
        'neuro-card': 'rgba(26, 29, 35, 0.65)', // Verre sombre
        'neon-cyan': '#00F2FE',
        'neon-purple': '#4FACFE',
        'neon-indigo': '#764AFE',   // Troisième couleur pour plus de richesse
        'neuro-border': 'rgba(255, 255, 255, 0.06)', // Bordure très subtile
      },
      fontFamily: {
        // On utilisera 'Inter' ou une police sans-serif moderne
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
      },
      boxShadow: {
        'neon-cyan-sm': '0 0 10px rgba(0, 242, 254, 0.2)',
        'neon-purple-sm': '0 0 10px rgba(79, 172, 254, 0.2)',
        'neon-purple-lg': '0 10px 40px rgba(79, 172, 254, 0.15)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)', // Ombre pour effet verre
      },
      backdropBlur: {
        'neuro': '16px', // Effet de flou plus prononcé
      }
    },
  },
  plugins: [],
}