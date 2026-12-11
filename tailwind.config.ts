import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        brand: "rgb(var(--brand) / <alpha-value>)",
        mastery: "rgb(var(--mastery) / <alpha-value>)",
        caution: "rgb(var(--caution) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-arabic)", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(30,36,43,0.04), 0 10px 30px rgba(30,36,43,0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
