import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({
  plugins: [actviewPlugin()],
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
    ],
  },
})
