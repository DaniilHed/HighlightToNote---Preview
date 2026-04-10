import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path' // Use standard path

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Use resolve here to ensure the absolute path is correct
      '@f': resolve(__dirname, './src/shared/functions'),
    },
  },
  build: {
    rollupOptions: {
    input: {
      popup: resolve(__dirname, "src/pages/popup/popup.html"),
      index: resolve(__dirname, "index.html"),
      // Add your background script here!
      background: resolve(__dirname, "src/background/background.ts"), 
    },
    output: {
      // This ensures the background script is named "background.js" 
      // instead of "background-D2PEsn9C.js"
      entryFileNames: `[name].js`,
      chunkFileNames: `assets/[name].js`,
      assetFileNames: `assets/[name].[ext]`,
    },
  },
    outDir: 'dist',
    emptyOutDir: true,
  },
})