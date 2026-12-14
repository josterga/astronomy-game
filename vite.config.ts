import basicSsl from "@vitejs/plugin-basic-ssl";
import { defineConfig } from "vitest/config";

// `npm run dev:phone` serves over HTTPS on the local network with an untrusted certificate,
// so a phone browser allows location and the share sheet (both need a secure page).
export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: mode === "phone" ? [basicSsl({ name: "noctle-dev" })] : [],
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
  },
}));
