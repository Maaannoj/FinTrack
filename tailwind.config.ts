import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#EDEFE8",
        card: "#F7F8F3",
        ground: "#16211F",
        "ground-2": "#22322E",
        ink: "#16211F",
        "ink-soft": "#5C6862",
        "ink-faint": "#8B958E",
        rule: "#CFD4CA",
        "rule-soft": "#DFE3DA",
        blue: "#2F5A78",
        green: "#2E6B57",
        ochre: "#B78E1F",
        red: "#A63A2B",
      },
      fontFamily: {
        display: ["var(--font-display)", "Bricolage Grotesque", "sans-serif"],
        body: ["var(--font-body)", "Familjen Grotesk", "Segoe UI", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xs: "3px",
      },
      maxWidth: {
        wrap: "1140px",
      },
    },
  },
  plugins: [],
};

export default config;
