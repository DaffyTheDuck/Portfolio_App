import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // the astronaut walk is the home page; the scrolling site lives on at /classic.html
      input: { main: "index.html", classic: "classic.html" },
    },
  },
});
