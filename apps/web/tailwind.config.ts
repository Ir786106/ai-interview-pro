import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#4F46E5",
          light: "#818CF8",
        },
        accent: "#06B6D4",
        surface: {
          DEFAULT: "#141428",
          elevated: "#1A1A35",
          hover: "#22224A",
        },
        bg: {
          primary: "#0A0A14",
          secondary: "#0F0F1E",
        },
      },
      backgroundImage: {
        "gradient-hero": "linear-gradient(135deg, #4F46E5 0%, #06B6D4 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
