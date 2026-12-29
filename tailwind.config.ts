import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#292B28", pine: "#354438", paper: "#F5F1E8", bronze: "#A18A61" } } },
  plugins: []
};
export default config;
