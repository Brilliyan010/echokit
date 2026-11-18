import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    alias: { echokit: new URL('../echokit/src/index.ts', import.meta.url).pathname },
  },
});
