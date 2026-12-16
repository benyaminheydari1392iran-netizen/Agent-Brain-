import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-vazir)", "Vazirmatn", "Tahoma", "sans-serif"] },
      keyframes: {
        floaty: { "0%,100%": { transform: "translate(0,0) scale(1)" }, "33%": { transform: "translate(40px,-30px) scale(1.1)" }, "66%": { transform: "translate(-30px,25px) scale(0.95)" } },
        twinkle: { "0%,100%": { opacity: "0.2" }, "50%": { opacity: "1" } },
        wave: { "0%,100%": { transform: "rotate(0deg)" }, "25%": { transform: "rotate(-25deg)" }, "75%": { transform: "rotate(15deg)" } },
        bob: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        drip: { "0%": { transform: "translateY(0)", opacity: "0" }, "20%": { opacity: "1" }, "100%": { transform: "translateY(14px)", opacity: "0" } },
      },
      animation: {
        floaty: "floaty 18s ease-in-out infinite",
        twinkle: "twinkle 3s ease-in-out infinite",
        wave: "wave 1s ease-in-out infinite",
        bob: "bob 3s ease-in-out infinite",
        drip: "drip 1.6s ease-in infinite",
      },
    },
  },
  plugins: [],
};
export default config;
