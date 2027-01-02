import { defineConfig } from 'vitest/config'
import { resolve } from 'node:path'

const root = import.meta.dirname

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^node\//,
        replacement: resolve(root, 'src/node') + '/',
      },
      {
        find: /^shared\//,
        replacement: resolve(root, 'src/shared') + '/',
      },
    ],
  },
  test: {
    environment: 'node',
    globals: true,
    include: ['test/**/*.test.ts'],
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
