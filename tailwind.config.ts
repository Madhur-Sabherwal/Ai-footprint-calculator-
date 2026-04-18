import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0A0A0B",
          900: "#111113",
          800: "#1A1A1D",
          700: "#26262B",
          600: "#3A3A42",
          500: "#5C5C66",
          400: "#8A8A95",
          300: "#B8B8C2",
          200: "#D8D8DF",
          100: "#EEEEF0",
          50: "#F5F5F0",
        },
        water: {
          DEFAULT: "#67E8F9",
          dark: "#0891B2",
          muted: "#164E63",
        },
        carbon: {
          DEFAULT: "#FBBF24",
          dark: "#D97706",
          muted: "#78350F",
        },
        energy: {
          DEFAULT: "#A78BFA",
          dark: "#7C3AED",
          muted: "#4C1D95",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        "stat": ["clamp(2.5rem, 6vw, 4.5rem)", { lineHeight: "0.95", letterSpacing: "-0.03em" }],
        "stat-sm": ["clamp(1.75rem, 3.5vw, 2.5rem)", { lineHeight: "1", letterSpacing: "-0.02em" }],
      },
      letterSpacing: {
        "micro": "0.18em",
      },
    },
  },
  plugins: [],
};

export default config;
