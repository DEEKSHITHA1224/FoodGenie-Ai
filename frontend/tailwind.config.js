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
        primary: "#d0bcff",
        secondary: "#ffb690",
        "secondary-container": "#ec6a06",
        background: "#0b1326",
        "surface-card": "#1E293B",
        "border-subtle": "rgba(255, 255, 255, 0.08)",
        "bg-primary": "#0F172A",
        "bg-secondary": "#111827",
        "accent-green": "#22C55E",
        "accent-yellow": "#FACC15",
        "surface-container": "#171f33",
        "surface-container-high": "#222a3d",
        "surface-container-low": "#131b2e",
        "surface-container-lowest": "#060e20",
        "surface-container-highest": "#2d3449",
        "on-background": "#dae2fd",
        "on-surface-variant": "#cbc3d7",
        outline: "#958ea0"
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Montserrat', 'sans-serif']
      }
    },
  },
  plugins: [],
}
