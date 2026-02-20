import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        games: resolve(__dirname, "games.html"),
        chat: resolve(__dirname, "chat.html"),
        auth: resolve(__dirname, "auth.html")
      }
    }
  }
});
