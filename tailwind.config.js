/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Premium dark backgrounds
        dark: {
          900: '#0a0a12',
          800: '#0f0f1a',
          700: '#1a0a2e',
          600: '#1a1a2e',
          500: '#16213e',
          surface: 'rgba(30, 20, 50, 0.7)',
          card: 'rgba(40, 30, 70, 0.5)',
        },
        // Gradient accent colors
        accent: {
          purple: '#8b5cf6',
          violet: '#a78bfa',
          pink: '#ec4899',
          rose: '#f472b6',
          fuchsia: '#d946ef',
        },
        // Glass effect colors
        glass: {
          bg: 'rgba(255, 255, 255, 0.08)',
          border: 'rgba(255, 255, 255, 0.15)',
          borderLight: 'rgba(255, 255, 255, 0.25)',
          glow: 'rgba(139, 92, 246, 0.3)',
        },
        // Semantic colors with glow
        success: {
          DEFAULT: '#10b981',
          light: '#34d399',
          glow: 'rgba(16, 185, 129, 0.4)',
        },
        danger: {
          DEFAULT: '#f43f5e',
          light: '#fb7185',
          glow: 'rgba(244, 63, 94, 0.4)',
        },
        // Primary (kept for compatibility)
        primary: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7c3aed',
          800: '#6b21a8',
          900: '#581c87',
        },
      },
      backgroundImage: {
        'gradient-main': 'linear-gradient(135deg, #0a0a12 0%, #1a0a2e 50%, #0f172a 100%)',
        'gradient-accent': 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
        'gradient-success': 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
        'gradient-danger': 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)',
      },
    },
  },
  plugins: [],
};
