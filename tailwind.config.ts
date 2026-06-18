import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "#0f0f13",
        card: "#1a1a24",
        accent: "#6c63ff",
        rising: "#22c55e",
        falling: "#ef4444",
        fore: "#f1f1f1",
        sub: "#8b8b9e",
      },
    },
  },
  plugins: [],
};
export default config;
