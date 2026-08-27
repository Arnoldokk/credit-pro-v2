/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
      },
      colors: {
        brand: {
          black: "#0a0a0c",
          dark: "#141416",
          slate: "#28282c",
          borderDark: "#3a3a40",
          borderLight: "#d8d8de",
          bgLight: "#f5f6f8",
        },
      },
    },
  },
  plugins: [],
};
