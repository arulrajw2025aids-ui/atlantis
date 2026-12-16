/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        abyss: "#07111F",
        card: "#0D1B2A",
        secondary: "#132238",
        border: "rgba(255,255,255,.08)",
        accent: "#2EA8FF",
        success: "#2ECC71",
        warning: "#F39C12",
        danger: "#E74C3C",
        purple: "#7C5CFF",
        ink: {
          100: "#EAF1F8",
          300: "#A9BBCE",
          500: "#748AA1",
          700: "#455A72",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        atl: "20px",
      },
      boxShadow: {
        soft: "0 8px 30px rgba(0,0,0,0.25)",
        card: "0 4px 18px rgba(0,0,0,0.28)",
        glow: "0 0 0 1px rgba(46,168,255,0.35), 0 8px 24px rgba(46,168,255,0.12)",
      },
      keyframes: {
        sonarPulse: {
          "0%": { transform: "scale(0.4)", opacity: "0.8" },
          "100%": { transform: "scale(3.2)", opacity: "0" },
        },
        sweep: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
      },
      animation: {
        sonarPulse: "sonarPulse 2.8s ease-out infinite",
        sweep: "sweep 6s linear infinite",
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};
