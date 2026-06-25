/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#2563EB",
          dark: "#1D4ED8",
          light: "#60A5FA",
        },
        background: {
          DEFAULT: "#0F172A",
          card: "#1E293B",
          alt: "#0B0F19",
        },
        success: {
          DEFAULT: "#22C55E",
          dark: "#15803D",
          light: "#4ADE80",
        },
        warning: {
          DEFAULT: "#F59E0B",
          dark: "#B45309",
          light: "#FBBF24",
        },
        critical: {
          DEFAULT: "#EF4444",
          dark: "#B91C1C",
          light: "#F87171",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
}
