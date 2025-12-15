import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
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
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",

        // Uttarakhand Spiritual Orange Theme
        primary: {
          DEFAULT: "hsl(18, 100%, 60%)", // Sunset Orange #FF9966
          foreground: "hsl(0, 0%, 100%)", // Pure White
          border: "hsl(18, 100%, 70%)",
        },
        secondary: {
          DEFAULT: "hsl(30, 100%, 50%)", // Sacred Saffron #FF9900
          foreground: "hsl(20, 14.3%, 4.1%)",
          border: "hsl(30, 100%, 60%)",
        },
        destructive: {
          DEFAULT: "hsl(0, 84.2%, 60.2%)",
          foreground: "hsl(0, 0%, 98%)",
          border: "hsl(0, 84.2%, 70.2%)",
        },
        muted: {
          DEFAULT: "hsl(35, 30%, 96%)", // Warm Cream
          foreground: "hsl(25, 5.3%, 44.7%)",
        },
        accent: {
          DEFAULT: "hsl(45, 100%, 65%)", // Golden Light
          foreground: "hsl(20, 14.3%, 4.1%)",
        },
        popover: {
          DEFAULT: "hsl(0, 0%, 100%)",
          foreground: "hsl(20, 14.3%, 4.1%)",
        },
        card: {
          DEFAULT: "hsl(0, 0%, 100%)",
          foreground: "hsl(20, 14.3%, 4.1%)",
          border: "hsl(20, 10%, 90%)",
        },
        sidebar: {
          DEFAULT: "hsl(25, 95%, 98%)",
          foreground: "hsl(20, 14.3%, 4.1%)",
          primary: "hsl(18, 100%, 60%)",
          "primary-foreground": "hsl(0, 0%, 100%)",
          accent: "hsl(35, 30%, 96%)",
          "accent-foreground": "hsl(20, 14.3%, 4.1%)",
          border: "hsl(20, 20%, 85%)",
          ring: "hsl(18, 100%, 60%)",
        },
        button: {
          outline: "hsl(20, 10%, 90%)",
        },
        badge: {
          outline: "hsl(20, 10%, 90%)",
        },

        // Custom Spiritual Colors
        spiritual: {
          orange: "hsl(18, 100%, 60%)",
          saffron: "hsl(30, 100%, 50%)",
          gold: "hsl(45, 100%, 65%)",
          purple: "hsl(270, 80%, 65%)",
          mountain: "hsl(210, 20%, 30%)",
          sunrise: "hsl(25, 100%, 70%)",
          temple: "hsl(15, 90%, 55%)",
        }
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
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
        "glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(255, 153, 102, 0.3)" },
          "50%": { boxShadow: "0 0 40px rgba(255, 153, 102, 0.6)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite",
      },
      boxShadow: {
        elevate: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
        "elevate-2": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        "spiritual": "0 4px 20px rgba(255, 153, 102, 0.2), 0 8px 40px rgba(167, 139, 250, 0.1)",
      },
      backgroundImage: {
        "spiritual-gradient": "linear-gradient(135deg, #ff9966 0%, #ff5e62 100%)",
        "mountain-gradient": "linear-gradient(180deg, #fff8f0 0%, #ffe4cc 100%)",
        "sunrise-gradient": "linear-gradient(90deg, #ff9966 0%, #ffb84d 50%, #a78bfa 100%)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
