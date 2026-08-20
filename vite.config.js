import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [
    vue(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 8080, // to stay consistant with old ports
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.spec.ts'],
    // keeps the date-dependent tests deterministic regardless of the machine's timezone
    env: { TZ: 'America/Chicago' },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/utils/**', 'src/stores/**'],
      // types.ts only holds type declarations, and const.js is unused legacy data
      exclude: ['src/utils/types.ts', 'src/utils/const.js'],
    },
  },
});
