/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#1E1726",
          soft: "#4D4259",
          mute: "#847891",
        },
        brand: {
          50: "#F7F4FA",
          100: "#ECE5F3",
          200: "#D7C9E6",
          300: "#B8A2D1",
          400: "#9478B5",
          500: "#6E5291",
          600: "#543B73",
          700: "#3E2A57",
          800: "#2A1B3C",
        },
        rose: {
          300: "#E3B5BD",
          400: "#C98B98",
          500: "#A86675",
          600: "#8A4C5B",
        },
        peach: {
          200: "#F5E7DC",
          300: "#E8D2C0",
          400: "#D4B49A",
          500: "#B89274",
        },
        mint: {
          200: "#DFECE6",
          300: "#C1D9CE",
          400: "#8FB8A6",
          500: "#5F917C",
        },
        gold: {
          200: "#F3E5BE",
          400: "#C9A654",
          500: "#A88432",
        },
        canvas: "#F8F5F0",
      },
      fontFamily: {
        display: [
          '"Cormorant Garamond"',
          '"Playfair Display"',
          '"Noto Nastaliq Urdu"',
          "Georgia",
          "serif",
        ],
        sans: [
          '"Plus Jakarta Sans"',
          '"Noto Naskh Arabic"',
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        glow: "0 10px 28px -12px rgba(84, 59, 115, 0.24)",
        soft: "0 8px 24px -14px rgba(30, 23, 38, 0.12)",
        pop: "0 16px 36px -16px rgba(30, 23, 38, 0.22)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -8px, 0)" },
        },
        ripple: {
          "0%": { transform: "scale(0.6)", opacity: "0.45" },
          "100%": { transform: "scale(1.85)", opacity: "0" },
        },
        gradient: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        knock: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "20%": { transform: "rotate(-8deg)" },
          "40%": { transform: "rotate(4deg)" },
          "60%": { transform: "rotate(-6deg)" },
          "80%": { transform: "rotate(2deg)" },
        },
        blob: {
          "0%, 100%": { borderRadius: "46% 54% 58% 42% / 44% 48% 52% 56%" },
          "50%": { borderRadius: "56% 44% 44% 56% / 52% 54% 46% 48%" },
        },
        pop: {
          "0%": { transform: "scale(0.96)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        float: "float 10s ease-in-out infinite",
        ripple: "ripple 3.2s ease-out infinite",
        gradient: "gradient 10s ease infinite",
        shimmer: "shimmer 1.8s ease-in-out infinite",
        knock: "knock 3s ease-in-out infinite",
        blob: "blob 18s ease-in-out infinite",
        pop: "pop 0.35s ease-out both",
      },
    },
  },
  plugins: [],
};