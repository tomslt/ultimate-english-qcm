import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Base relative : le site fonctionne aussi bien sur GitHub Pages
// (https://tomslt.github.io/ultimate-english-qcm/) qu'en local.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
  },
});
