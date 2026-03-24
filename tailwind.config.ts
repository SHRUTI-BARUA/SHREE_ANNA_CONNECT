import type { Config } from "tailwindcss"
import tailwindAnimate from "tailwindcss-animate"

const config: Config = {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // --- SHADCN UI DEFAULTS (Keep these for components) ---
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },

        shree: {
          cream: "#FFFDF7",
          gold: "#D4A017",
          rust: "#B45309",
          green: "#4D7C0F",
          brown: "#5C4033",
        },

        // --- NEW SHREE ANNA / ORGANIC THEME COLORS ---
        // These match the "Coffee Table Book" aesthetic
        paper: "#FFFDF7", // Cream background
        earth: {
          50: "#F5F0E1", // Hover background
          100: "#E5DCC5", // Borders
          600: "#8C7B70", // Subtitles / Muted text
          800: "#5C4033", // Primary Text (Dark Brown)
          900: "#4A3B32", // Darkest Brown
        },
        gold: {
          DEFAULT: "#D4A017", // Harvest Gold (Accents)
          light: "#EADDCA",   // Light Gold
        },
        olive: "#6B8E23", // Organic Green (Icons)

        // (Optional: Keeping your old brand colors just in case)
        brand: {
          orange: "hsl(var(--brand-orange))",
          green: "hsl(var(--brand-green))",
          "green-dark": "hsl(var(--brand-green-dark))",
          blue: "hsl(var(--brand-blue))",
          purple: "hsl(var(--brand-purple))",
        },
      },
      fontFamily: {
        // Body text: Clean and readable
        sans: [
          '"Noto Sans"',
          '"Noto Sans Devanagari"',
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        // Headings: Premium "Book Title" look (Important for the new theme)
        serif: [
          '"Merriweather"',
          '"Playfair Display"',
          '"Times New Roman"',
          "serif",
        ],
      },
      backgroundImage: {
        "gradient-orange-green": "var(--gradient-orange-green)",
        "gradient-header": "var(--gradient-header)",
        "organic-pattern": "url('/branding/subtle-grain.png')",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [tailwindAnimate],
}

export default config