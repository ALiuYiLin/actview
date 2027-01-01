import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

const dir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(dir, '../../../..')

export default defineConfig({
  root: dir,
  plugins: [actviewPlugin()],
  define: {
    __DEV__: 'true',
  },
  resolve: {
    preserveSymlinks: false,
  },
  server: {
    fs: {
      allow: [repoRoot],
    },
  },
})
