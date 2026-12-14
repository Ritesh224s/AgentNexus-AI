/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        canvas: "#080b11",
        panel: "#0f141e",
        elevated: "#151c2a",
        rim: "rgba(255, 255, 255, 0.08)",
        bone: "#eef2f8",
        mist: "#8b96a9",
        signal: {
          DEFAULT: "#10b981",
          bright: "#34d399",
          dim: "rgba(16, 185, 129, 0.14)",
        },
        amberflare: {
          DEFAULT: "#f59e0b",
          dim: "rgba(245, 158, 11, 0.14)",
        },
        pulse: {
          DEFAULT: "#38bdf8",
          dim: "rgba(56, 189, 248, 0.14)",
        },
        iris: {
          DEFAULT: "#a78bfa",
          dim: "rgba(167, 139, 250, 0.14)",
        },
      },
      boxShadow: {
        deck: "0 18px 50px -15px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.06)",
        glow: "0 0 28px -6px rgba(16, 185, 129, 0.35)",
      },
    },
  },
  plugins: [],
};
