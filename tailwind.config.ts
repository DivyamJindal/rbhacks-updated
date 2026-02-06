import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Base
        background: "var(--background)",
        foreground: "var(--foreground)",
        "background-secondary": "var(--background-secondary)",
        "background-tertiary": "var(--background-tertiary)",
        "foreground-muted": "var(--foreground-muted)",

        // Primary - Emerald
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          light: "var(--primary-light)",
          dark: "var(--primary-dark)",
        },

        // Secondary - Teal
        secondary: {
          DEFAULT: "var(--secondary)",
          light: "var(--secondary-light)",
        },

        // Accent - Purple
        accent: {
          DEFAULT: "var(--accent)",
          light: "var(--accent-light)",
        },

        // Status
        success: "var(--success)",
        warning: "var(--warning)",
        error: "var(--error)",

        // Surface
        card: "var(--card)",
        "card-hover": "var(--card-hover)",
        border: "var(--border)",
        "border-hover": "var(--border-hover)",

        // Glass
        glass: {
          bg: "var(--glass-bg)",
          border: "var(--glass-border)",
        },
      },
      boxShadow: {
        glass: "var(--glass-shadow)",
      },
      animation: {
        "streak-flame": "streak-flame 0.8s ease-in-out infinite",
        "confetti": "confetti-fall 3s ease-out forwards",
      },
      backdropBlur: {
        glass: "12px",
      },
    },
  },
  plugins: [],
} satisfies Config;

