/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // warm paper base — replaces the flat white/pink-50 SaaS look
        cream: {
          50: "#FFFDF8",
          100: "#FFF7EA",
          200: "#FBEFDA",
          300: "#F3E2C6",
        },
        // deep plum ink for text, borders and hard shadows
        ink: {
          DEFAULT: "#2B1B2E",
          700: "#3E2A43",
          500: "#5C4563",
          400: "#8A7591",
          300: "#B9A9BE",
        },
        // signature hot pink
        pink: {
          50: "#FFF1F5",
          100: "#FFE0EA",
          200: "#FFC2D6",
          300: "#FF99BC",
          400: "#FF66A3",
          500: "#FF3D84",
          600: "#E01B6A",
          700: "#B01254",
        },
        // supporting accents, used sparingly
        butter: "#FFD97A",
        mint: "#8FE3C2",
        sky: "#A8D8FF",
      },
      fontFamily: {
        display: ["'Fraunces'", "Georgia", "serif"],
        body: ["'Nunito'", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      boxShadow: {
        // hard offset shadows — the "sticker" look
        sticker: "3px 3px 0 0 #2B1B2E",
        "sticker-lg": "6px 6px 0 0 #2B1B2E",
        "sticker-pink": "3px 3px 0 0 #FF3D84",
        "sticker-butter": "3px 3px 0 0 #FFD97A",
        soft: "0 10px 40px -10px rgba(43, 27, 46, 0.18)",
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-6px)" },
          "75%": { transform: "translateX(6px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        "tape-in": {
          "0%": { transform: "scaleX(0.4) rotate(-4deg)", opacity: "0" },
          "100%": { transform: "scaleX(1) rotate(-4deg)", opacity: "1" },
        },
      },
      animation: {
        pop: "pop 0.3s ease-out",
        float: "float 3s ease-in-out infinite",
        shake: "shake 0.4s ease-in-out",
        pulseGlow: "pulseGlow 2s ease-in-out infinite",
        wiggle: "wiggle 2.5s ease-in-out infinite",
        "tape-in": "tape-in 0.5s ease-out",
      },
    },
  },
  plugins: [],
};
