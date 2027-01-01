import { defineConfig } from 'vitest/config'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({
  plugins: [actviewPlugin()],
  define: {
    __DEV__: 'true',
  },
  test: {
    environment: 'happy-dom',
    include: [
      'packages/*/test/**/*.test.{ts,tsx}',
      'ecosystem/router/test/**/*.test.{ts,tsx}',
      'ecosystem/lucide/test/**/*.test.{ts,tsx}',
      'ecosystem/reka-ui/test/**/*.test.{ts,tsx}',
      'ecosystem/shadcn/components/test/**/*.test.{ts,tsx}',
      'ecosystem/store/test/**/*.test.{ts,tsx}',
      'ecosystem/cli/test/**/*.test.{ts,tsx}',
    ],
  },
})
