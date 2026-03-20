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
        background: "var(--background)",
        foreground: "var(--foreground)",
        violet: {
          primary: "#7C3AED",
          light: "#A78BFA",
          dark: "#5B21B6",
          glow: "#8B5CF6",
        },
        dark: {
          DEFAULT: "#0A0A0A",
          card: "#141414",
          border: "#1E1E1E",
          surface: "#1A1A2E",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "violet-glow":
          "radial-gradient(ellipse at center, rgba(124,58,237,0.15) 0%, transparent 70%)",
      },
      boxShadow: {
        "violet-sm": "0 0 10px rgba(124,58,237,0.3)",
        "violet-md": "0 0 20px rgba(124,58,237,0.4)",
        "violet-lg": "0 0 40px rgba(124,58,237,0.5)",
      },
      animation: {
        "pulse-slow": "pulse 3s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
