import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: "autoUpdate",
    includeAssets: ["icon.svg"],
    manifest: {
      name: "\u5ba2\u8a9e\u8077\u5834\u7df4\u7fd2",
      short_name: "\u5ba2\u8a9e\u7df4\u7fd2",
      description: "\u6bcf\u65e5\u4e00\u9ede\u9ede\uff0c\u7df4\u7fd2\u56db\u7e23\u8154\u8077\u5834\u5ba2\u8a9e",
      theme_color: "#f4f3ed", background_color: "#f4f3ed",
      display: "standalone", start_url: "/",
      icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
    },
    workbox: { navigateFallback: "/index.html" }
  })]
});
