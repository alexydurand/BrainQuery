/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt", // new questions published -> ask before reloading
      includeManifestIcons: false, // already precached by globPatterns
      manifest: {
        name: "BrainQuery",
        short_name: "BrainQuery",
        description: "QCM Data & BI sourcés, datés et contrôlés",
        lang: "fr",
        display: "standalone",
        start_url: "/",
        background_color: "#121214",
        theme_color: "#121214",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,json,woff2}"], // fonts too: the app works offline,
      },
    }),
  ],
  test: {
    environment: "node",
  },
});
