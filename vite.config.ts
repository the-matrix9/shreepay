import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    sourcemap: false, // never ship source maps: readable original code stays on your machine
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 700,
  },
  // Production: strip console/debugger calls and license comments, minify identifiers.
  esbuild: mode === 'production' ? { drop: ['console', 'debugger'], legalComments: 'none' } : {},
}));
