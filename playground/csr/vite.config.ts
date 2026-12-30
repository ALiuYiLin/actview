import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig(({ command }) => ({
  plugins: [actviewPlugin()],
  define: {
    __DEV__: command === 'serve' ? 'true' : 'false',
  },
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: '@actview/jsx',
  },
  optimizeDeps: {
    exclude: [
      'actview',
      '@actview/reactivity',
      '@actview/render',
      '@actview/components',
      '@actview/jsx',
      '@actview/shared',
    ],
  },
}))
