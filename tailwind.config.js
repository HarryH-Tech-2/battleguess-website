/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Regimental olive green. Shifted from Tailwind's bright green so the
        // whole site reads as a field map rather than a SaaS dashboard, and so
        // white text on primary-500+ passes WCAG AA.
        primary: {
          50: '#f3f6ef',
          100: '#e3ebdc',
          200: '#c7d7bb',
          300: '#a2bd93',
          400: '#6f9a63',
          500: '#4a7a40',
          600: '#3b6433',
          700: '#2f5229',
          800: '#27431f',
          900: '#1f361a',
          950: '#142312',
        },
        // Decorative emerald usages follow the same olive family.
        emerald: {
          50: '#f3f6ef',
          100: '#e3ebdc',
          200: '#c7d7bb',
          300: '#a2bd93',
          400: '#6f9a63',
          500: '#4a7a40',
          600: '#3b6433',
          700: '#2f5229',
          800: '#27431f',
          900: '#1f361a',
        },
        // Brass: the one accent. Rules, focus rings, the active round.
        brass: {
          100: '#f4ecd6',
          200: '#e8d6a6',
          300: '#d6b96f',
          400: '#c29d4a',
          500: '#a8843a',
          600: '#8a6a26',
          700: '#6b511c',
        },
        paper: '#eef0e6',
        sheet: '#fcfcf8',
        ink: '#1f2a1e',
      },
      fontFamily: {
        display: ['"Barlow Condensed"', '"Arial Narrow"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        sheet: '0 1px 0 rgba(255,255,255,0.8) inset, 0 1px 2px rgba(31,42,30,0.06), 0 8px 24px -8px rgba(31,42,30,0.18)',
        lift: '0 1px 0 rgba(255,255,255,0.8) inset, 0 2px 4px rgba(31,42,30,0.08), 0 18px 40px -14px rgba(31,42,30,0.28)',
      },
      animation: {
        'shake': 'shake 0.5s ease-in-out',
        'bounce-in': 'bounceIn 0.5s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-8px)' },
          '75%': { transform: 'translateX(8px)' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(168, 132, 58, 0.45)' },
          '50%': { boxShadow: '0 0 20px rgba(168, 132, 58, 0.75)' },
        },
      },
    },
  },
  plugins: [],
}
