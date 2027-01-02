import json from '@rollup/plugin-json'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import { builtinModules } from 'node:module'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'rollup'
import esbuild from 'rollup-plugin-esbuild'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)))

const externalPackages = new Set([
  ...Object.keys(pkg.dependencies || {}),
  ...Object.keys(pkg.peerDependencies || {}),
  'markdown-it-mathjax3',
])

const external = (id) =>
  id.startsWith('node:') ||
  builtinModules.includes(id) ||
  externalPackages.has(id) ||
  [...externalPackages].some((name) => id.startsWith(`${name}/`))

export default defineConfig({
  input: {
    index: 'src/node/index.ts',
    cli: 'src/node/cli.ts',
    markdown: 'src/node/markdown/index.ts',
  },
  output: {
    format: 'esm',
    dir: 'dist/node',
    entryFileNames: '[name].js',
    chunkFileNames: 'chunk-[hash].js',
  },
  external,
  plugins: [
    nodeResolve({
      extensions: ['.ts', '.tsx', '.mjs', '.js', '.json'],
      preferBuiltins: true,
    }),
    esbuild({ target: 'node20' }),
    json(),
  ],
  onwarn(warning, warn) {
    if (warning.code !== 'EVAL') warn(warning)
  },
})
