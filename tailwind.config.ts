import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { display: ["var(--font-display)"], body: ["var(--font-body)"] },
      boxShadow: { chunky: "0 8px 0 rgba(36, 35, 49, .18)" }
    }
  },
  plugins: []
} satisfies Config;
