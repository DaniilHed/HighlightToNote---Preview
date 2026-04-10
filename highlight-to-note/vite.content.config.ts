import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: false, // ⚠️ important (don’t wipe other build)

    rollupOptions: {
      input: resolve(__dirname, "src/content/contentScript.ts"),

      output: {
        entryFileNames: "contentScript.js",
        format: "iife", // 🔥 critical
        inlineDynamicImports: true, // 🔥 now valid (single input)
      },
    },
  },
});