import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules\\react\\') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules\\react-dom\\') ||
            id.includes('node_modules/scheduler/') ||
            id.includes('node_modules\\scheduler\\')
          ) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/three') || id.includes('node_modules\\three')) {
            return 'three-core';
          }
          if (id.includes('@react-three')) {
            return 'r3f';
          }
          if (id.includes('node_modules/gsap') || id.includes('node_modules\\gsap')) {
            return 'gsap';
          }
          if (id.includes('framer-motion')) {
            return 'motion';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
});
