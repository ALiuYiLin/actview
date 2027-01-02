import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { rollup } from 'rollup'
import esbuild from 'rollup-plugin-esbuild'
import { nodeResolve } from '@rollup/plugin-node-resolve'

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const pkg = JSON.parse(
  fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8'),
)
const dist = path.join(pkgRoot, 'dist')
const srcRoot = path.join(pkgRoot, 'src')
const esmOut = path.join(dist, 'esm')
const typesOut = path.join(dist, 'types')
const typesTmp = path.join(dist, 'types-tmp')

const runtimeDependencies = [
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
]

const external = (id) =>
  id === 'actview' ||
  id === '@actview/jsx' ||
  id.startsWith('@actview/jsx/') ||
  runtimeDependencies.some((dep) => id === dep || id.startsWith(`${dep}/`))

function collectSourceFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) collectSourceFiles(full, out)
    else if (
      /\.(ts|tsx)$/.test(entry.name) &&
      !entry.name.endsWith('.test-d.ts')
    ) {
      out.push(full)
    }
  }
  return out
}

fs.rmSync(dist, { recursive: true, force: true })

// 每个组件族都有独立子路径入口，必须保留模块文件而不是只产出根包。
const sourceFiles = collectSourceFiles(srcRoot)
if (sourceFiles.length === 0) {
  throw new Error('[build] reka-ui: no source modules found')
}

const input = Object.fromEntries(
  sourceFiles.map((file) => {
    const relative = path.relative(srcRoot, file).replaceAll(path.sep, '/')
    return [relative.replace(/\.tsx?$/, ''), file]
  }),
)

console.log('[build] reka-ui (js)')
const bundle = await rollup({
  input,
  external,
  plugins: [
    nodeResolve({
      extensions: ['.ts', '.tsx', '.js', '.mjs', '.json'],
      preferBuiltins: false,
    }),
    esbuild({
      target: 'es2023',
      jsx: 'automatic',
      jsxImportSource: '@actview/jsx',
      tsconfig: false,
    }),
  ],
})

try {
  await bundle.write({
    dir: esmOut,
    format: 'es',
    entryFileNames: '[name].mjs',
    chunkFileNames: '[name]-[hash].mjs',
    preserveModules: true,
    preserveModulesRoot: srcRoot,
    sourcemap: false,
    banner: `/**\n * @license @actview/reka-ui v${pkg.version} - MIT\n *\n * Native ActView port derived from Reka UI (https://github.com/unovue/reka-ui).\n * See LICENSE in the package root for attribution and license text.\n */`,
  })
} finally {
  await bundle.close()
}

const missingOutputs = sourceFiles
  .map((file) => {
    const relative = path.relative(srcRoot, file).replaceAll(path.sep, '/')
    return path.join(esmOut, relative.replace(/\.tsx?$/, '.mjs'))
  })
  .filter((file) => !fs.existsSync(file))

if (missingOutputs.length > 0) {
  throw new Error(
    `[build] reka-ui: ${missingOutputs.length} module(s) missing, e.g. ${missingOutputs[0]}`,
  )
}

console.log('[build] reka-ui (types)')
const tscPath = require.resolve('typescript/lib/tsc.js')
execFileSync(
  process.execPath,
  [tscPath, '-p', path.join(pkgRoot, 'tsconfig.build.json')],
  { cwd: pkgRoot, stdio: 'inherit' },
)

// tsc 会把通过 paths 引用的 ActView 源码一起纳入程序；只保留本包声明。
const emittedTypes = path.join(typesTmp, 'ecosystem', 'reka-ui', 'src')
if (!fs.existsSync(emittedTypes)) {
  throw new Error('[build] reka-ui: emitted declarations missing')
}
fs.cpSync(emittedTypes, typesOut, { recursive: true })
fs.rmSync(typesTmp, { recursive: true, force: true })

if (!fs.existsSync(typesOut)) {
  throw new Error('[build] reka-ui: declaration output missing')
}

console.log('[build] reka-ui done')
