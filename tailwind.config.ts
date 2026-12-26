import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        olive: {
          DEFAULT: "#3C4226",
          dark: "#2E331D",
          deeper: "#232915",
          mid: "#343C20",
          light: "#46502C",
        },
        cream: {
          DEFAULT: "#FBF9F4",
          nav: "#F7F3EA",
          admin: "#F4F2EC",
          warm: "#EAE0CC",
          muted: "#D6CEBC",
          border: "#E6DFD1",
        },
        caramel: {
          DEFAULT: "#B87D4B",
          dark: "#9E6637",
          price: "#A66D3B",
          soft: "#F6ECE1",
        },
        ink: {
          DEFAULT: "#2E331D",
          muted: "#5E6153",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
