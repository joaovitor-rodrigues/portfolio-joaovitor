import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Site público: trocam de valor quando a página escurece (app/globals.css)
        fundo: "var(--fundo)",
        quadro: "var(--quadro)",
        texto: "var(--texto)",
        suave: "var(--suave)",
        linha: "var(--linha)",
        destaque: "var(--destaque)",
        "sobre-destaque": "var(--sobre-destaque)",
        // Painel admin
        purple: {
          50: "#F5F3FF",
          100: "#EDE9FE",
          200: "#DDD6FE",
          300: "#C4B5FD",
          400: "#A78BFA",
          500: "#8B5CF6",
          600: "#7C3AED",
          700: "#6D28D9",
          800: "#5B21B6",
          900: "#4C1D95",
        },
      },
      fontFamily: {
        sans: ["var(--font-archivo)", "Arial", "sans-serif"],
        display: ["var(--font-archivo)", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
