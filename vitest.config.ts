import { defineConfig } from 'vitest/config'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({
  plugins: [actviewPlugin()],
  define: {
    __DEV__: 'true',
  },
  test: {
    environment: 'happy-dom',
    include: ['packages/*/test/**/*.test.{ts,tsx}'],
  },
})
