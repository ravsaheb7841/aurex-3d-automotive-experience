import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        privacy: fileURLToPath(new URL('./privacy/index.html', import.meta.url)),
        legal: fileURLToPath(new URL('./legal/index.html', import.meta.url)),
        cookies: fileURLToPath(new URL('./cookies/index.html', import.meta.url)),
      },
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (id.includes('/node_modules/three-stdlib/')) return 'three-stdlib';
          if (id.includes('/node_modules/three/')) return 'three-core';
          if (id.includes('/node_modules/@react-three/fiber/')) return 'r3f';
          if (id.includes('/node_modules/@react-three/drei/')) return 'drei';
          if (id.includes('/node_modules/react-reconciler/')) return 'react-renderer';
          if (id.includes('/node_modules/@monogrid/gainmap-js/')) return 'gainmap';
        },
      },
    },
  },
});
