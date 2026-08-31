import type { Config } from "tailwindcss";

const withAlpha = (v: string) => `rgb(var(${v}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: withAlpha("--paper"),
        card: withAlpha("--card"),
        ground: withAlpha("--ground"),
        ink: withAlpha("--ink"),
        "ink-soft": withAlpha("--ink-soft"),
        "ink-faint": withAlpha("--ink-faint"),
        rule: withAlpha("--rule"),
        "rule-soft": withAlpha("--rule-soft"),
        blue: withAlpha("--blue"),
        green: withAlpha("--green"),
        ochre: withAlpha("--ochre"),
        red: withAlpha("--red"),
        violet: withAlpha("--violet"),
        teal: withAlpha("--teal"),
        accent: withAlpha("--accent"),
        "accent-2": withAlpha("--accent-2"),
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
