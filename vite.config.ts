import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Include pdfjs-dist so esbuild converts the CJS build to ESM for dev mode.
    // Without this, the dynamic import fails on Vite's dev server.
    include: ['pdfjs-dist'],
  },
});
