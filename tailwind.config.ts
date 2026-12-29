import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-figtree)", "system-ui", "sans-serif"],
        display: ["var(--font-bricolage)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      colors: {
        brand: {
          50: "#f4f6f4",
          100: "#e4ebe5",
          200: "#c9d7cc",
          300: "#a2baa7",
          400: "#74977c",
          500: "#4d7456",
          600: "#1f3d2b",
          700: "#183022",
          800: "#13261b",
          900: "#0f1e15",
          950: "#09120d",
        },
        clay: {
          DEFAULT: "#c85a32",
          dark: "#ad4823",
          light: "#fdf3ef",
        },
        sand: {
          50: "#faf8f5",
          100: "#f3efe8",
          200: "#e6e0d5",
          300: "#d5ccb8",
        },
        pop: {
          DEFAULT: "#e8b949",
          dark: "#d19f2a",
          ink: "#1c1917",
        },
        mint: {
          DEFAULT: "#15803d",
          light: "#22c55e",
        },
      },
    },
  },
  plugins: [],
};

export default config;
