import type { Config } from "tailwindcss";

/**
 * Hatypo Studio design tokens (light, editorial, blue accent):
 *   background   #FFFFFF / #F6F6F6      text primary   #111111
 *   text muted   #848484                 border         #DADADA
 *   surface alt  #EEEEEE                 accent         #2A9DF4
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: "#FFFFFF",
          50: "#F6F6F6",
          100: "#EEEEEE",
          800: "#111111",
          900: "#F6F6F6",
          950: "#FFFFFF",
        },
        ink: "#111111",
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F6F6F6",
          raised: "#EEEEEE",
          border: "#DADADA",
        },
        gold: {
          DEFAULT: "#2A9DF4",
          light: "#1B7BC7",
          pale: "#EAF4FE",
          dark: "#0F5590",
          deep: "#0B3F6B",
        },
        emerald: {
          DEFAULT: "#2A9DF4",
          light: "#1B7BC7",
          dark: "#111111",
          deep: "#111111",
        },
        cream: "#111111",
        muted: "#848484",
        // Warm gold used only for premium accents and gold shimmer motion.
        aurum: {
          DEFAULT: "#D9A441",
          light: "#F2CE7B",
          pale: "#FFF6E0",
          dark: "#A9791F",
          deep: "#6B4A10",
        },
      },
      fontFamily: {
        sans: [
          '"Inter Variable"',
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        display: [
          '"Plus Jakarta Sans Variable"',
          '"Plus Jakarta Sans"',
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        "glow-gold": "0 18px 40px -18px rgba(42, 157, 244, 0.55)",
        "glow-emerald": "0 18px 40px -18px rgba(42, 157, 244, 0.4)",
        card: "0 30px 70px -42px rgba(17, 17, 17, 0.28)",
        "inner-line": "inset 0 1px 0 0 rgba(17, 17, 17, 0.05)",
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(120deg, #5BB4F7 0%, #2A9DF4 48%, #1B7BC7 100%)",
        "gold-text": "linear-gradient(100deg, #111111 0%, #2A9DF4 100%)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "float-soft": {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-6px) rotate(1deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.7)", opacity: "0.8" },
          "100%": { transform: "scale(1.9)", opacity: "0" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "translateY(10px) scale(0.97)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(420%)" },
        },
        sparkle: {
          "0%, 100%": { opacity: "0.15", transform: "scale(0.7) rotate(0deg)" },
          "50%": { opacity: "1", transform: "scale(1.1) rotate(18deg)" },
        },
      },
      animation: {
        marquee: "marquee 36s linear infinite",
        float: "float 5s ease-in-out infinite",
        "float-soft": "float-soft 7s ease-in-out infinite",
        shimmer: "shimmer 2.4s linear infinite",
        "pulse-ring": "pulse-ring 2.4s ease-out infinite",
        "fade-in": "fade-in 0.25s ease-out both",
        "scale-in": "scale-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both",
        "spin-slow": "spin-slow 26s linear infinite",
        "spin-slower": "spin-slow 70s linear infinite",
        sparkle: "sparkle 3s ease-in-out infinite",
        "scan-line": "scan-line 3.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
