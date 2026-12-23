/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Fraunces", "Georgia", "serif"],
      },
      colors: {
        // warm brown accent
        brand: {
          50: "#faf6f2",
          100: "#f2e8dd",
          200: "#e4cfb9",
          300: "#d1ae8c",
          400: "#bb8a63",
          500: "#a8714a",
          600: "#8f5b3b",
          700: "#754832",
          800: "#5f3b2c",
          900: "#4e3226",
          950: "#2b1a13",
        },
        // dark mode surfaces (espresso)
        night: {
          950: "#120e0c",
          900: "#1a1512",
          800: "#231c18",
          700: "#2e2520",
          600: "#3d322b",
        },
      },
      keyframes: {
        fadeIn: { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "none" } },
      },
      animation: {
        "fade-in": "fadeIn .25s ease-out",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(28, 25, 23, 0.04), 0 4px 16px rgba(28, 25, 23, 0.06)",
      },
    },
  },
  plugins: [],
}
