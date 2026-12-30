import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { rollup } from 'rollup'
import esbuild from 'rollup-plugin-esbuild'
import dts from 'rollup-plugin-dts'
import { nodeResolve } from '@rollup/plugin-node-resolve'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const packages = [
  {
    dir: 'jsx',
    entries: {
      index: 'src/index.ts',
      'runtime/jsx-runtime': 'src/runtime/jsx-runtime.ts',
      'runtime/jsx-dev-runtime': 'src/runtime/jsx-dev-runtime.ts',
      global: 'src/global.ts',
    },
  },
  { dir: 'reactivity', entries: { index: 'src/index.ts' } },
  { dir: 'render', entries: { index: 'src/index.ts' } },
  { dir: 'components', entries: { index: 'src/index.ts' } },
  {
    dir: 'compiler',
    entries: { index: 'src/index.ts', 'vite/index': 'src/vite/index.ts' },
  },
  { dir: 'actview', entries: { index: 'src/index.ts' } },
]

const cwd = process.cwd()
const packagesRoot = path.join(root, 'packages')
let selected = packages
if (path.dirname(cwd) === packagesRoot) {
  selected = packages.filter((p) => p.dir === path.basename(cwd))
  if (selected.length === 0) {
    console.error(`[build] unknown package directory: ${cwd}`)
    process.exit(1)
  }
}

const external = (id) =>
  !id.startsWith('.') && !path.isAbsolute(id) && !id.startsWith('\0')

/** Rollup 原生解析不会把 ./x.js 映射到 ./x.ts，这里补齐 TS 源码里的 ESM 后缀写法 */
function tsJsResolve() {
  return {
    name: 'actview-ts-js-resolve',
    resolveId(source, importer) {
      if (!importer || (!source.startsWith('./') && !source.startsWith('../'))) {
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

async function buildPackage(pkg) {
  const pkgRoot = path.join(packagesRoot, pkg.dir)
  const dist = path.join(pkgRoot, 'dist')
  fs.rmSync(dist, { recursive: true, force: true })
  const input = Object.fromEntries(
    Object.entries(pkg.entries).map(([name, rel]) => [name, path.join(pkgRoot, rel)]),
  )

  console.log(`[build] ${pkg.dir} (js)`)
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

  console.log(`[build] ${pkg.dir} (dts)`)
  const dtsBundle = await rollup({
    input,
    external,
    plugins: [
      dts({
        tsconfig: path.join(root, 'tsconfig.base.json'),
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
}

for (const pkg of selected) {
  await buildPackage(pkg)
}
console.log(`[build] done: ${selected.map((p) => p.dir).join(', ')}`)
