/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: { lavender: "#b4afff" },
      fontFamily: { "plex-mono": ['"IBM Plex Mono"', "monospace"] },
    },
  },
  plugins: [],
}
