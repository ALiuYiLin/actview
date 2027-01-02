import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { rollup } from 'rollup'
import esbuild from 'rollup-plugin-esbuild'
import dts from 'rollup-plugin-dts'
import { nodeResolve } from '@rollup/plugin-node-resolve'

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const repoRoot = path.resolve(pkgRoot, '../..')
const dist = path.join(pkgRoot, 'dist')

const entries = {
  index: 'src/index.ts',
  global: 'src/global.ts',
  'runtime/jsx-runtime': 'src/runtime/jsx-runtime.ts',
  'runtime/jsx-dev-runtime': 'src/runtime/jsx-dev-runtime.ts',
}

const external = (id) =>
  !id.startsWith('.') && !path.isAbsolute(id) && !id.startsWith('\0')

/** Rollup 不会把 ./x.js 自动映射到 ./x.ts，这里补齐 TS 源码里的 ESM 后缀写法 */
function tsJsResolve() {
  return {
    name: 'actview-ts-js-resolve',
    resolveId(source, importer) {
      if (
        !importer ||
        (!source.startsWith('./') && !source.startsWith('../'))
      ) {
        return null
      }
      if (!source.endsWith('.js') && !source.endsWith('.jsx')) return null
      const base = path.resolve(path.dirname(importer), source)
      const stem = base.replace(/\.jsx?$/, '')
      for (const ext of ['.ts', '.tsx', '.mts', '.cts']) {
        const candidate = stem + ext
        if (fs.existsSync(candidate)) return candidate
      }
      return null
    },
  }
}

const input = Object.fromEntries(
  Object.entries(entries).map(([name, rel]) => [name, path.join(pkgRoot, rel)]),
)

fs.rmSync(dist, { recursive: true, force: true })

console.log('[build] jsx (js)')
const jsBundle = await rollup({
  input,
  external,
  plugins: [
    tsJsResolve(),
    nodeResolve({
      extensions: ['.ts', '.tsx', '.js', '.mjs', '.json'],
      preferBuiltins: false,
    }),
    esbuild({
      target: 'es2023',
      jsx: 'automatic',
      jsxImportSource: '@actview/jsx',
    }),
  ],
})
try {
  await jsBundle.write({
    dir: dist,
    format: 'es',
    entryFileNames: '[name].js',
    chunkFileNames: 'chunk-[hash].js',
    sourcemap: false,
  })
} finally {
  await jsBundle.close()
}

console.log('[build] jsx (dts)')
const dtsBundle = await rollup({
  input,
  external,
  plugins: [
    dts({
      tsconfig: path.join(repoRoot, 'tsconfig.base.json'),
      compilerOptions: { ignoreDeprecations: '6.0' },
      respectExternal: true,
    }),
  ],
})
try {
  await dtsBundle.write({
    dir: dist,
    format: 'es',
    entryFileNames: '[name].d.ts',
    chunkFileNames: 'chunk-[hash].d.ts',
    sourcemap: false,
  })
} finally {
  await dtsBundle.close()
}

console.log('[build] jsx done')
