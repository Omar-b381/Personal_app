/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1B4FE4",
        accent: "#F59E0B",
        background: "#0F1117",
        surface: "#1A1D27",
        textMain: "#E8E8F0",
        brandGreen: "#10B981",
        brandIndigo: "#6366F1",
        brandGold: "#F59E0B",
        brandRed: "#EF4444",
        brandPurple: "#8B5CF6",
        brandPink: "#EC4899",
        brandSky: "#0EA5E9"
      },
      fontFamily: {
        cairo: ["Cairo", "sans-serif"],
        tajawal: ["Tajawal", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"]
      }
    },
  },
  plugins: [
    require('tailwindcss-rtl'),
  ],
}
