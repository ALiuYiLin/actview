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
const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8'))
const dist = path.join(pkgRoot, 'dist')
const srcRoot = path.join(pkgRoot, 'src')
const esmOut = path.join(dist, 'esm')
const typesOut = path.join(dist, 'types')
const typesTmp = path.join(dist, 'types-tmp')

const external = (id) =>
  id === 'actview' ||
  id === '@actview/jsx' ||
  id.startsWith('@actview/jsx/')

function collectSourceFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) collectSourceFiles(full, out)
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full)
  }
  return out
}

fs.rmSync(dist, { recursive: true, force: true })

// 深导入（icons/*）以及只做 re-export 的 alias 模块都必须各自产出文件，
// 因此把所有源码模块作为入口而不是只给根入口，交给 preserveModules 输出。
const sourceFiles = collectSourceFiles(srcRoot)
const input = Object.fromEntries(
  sourceFiles.map((file) => {
    const relative = path
      .relative(srcRoot, file)
      .replaceAll(path.sep, '/')
    return [relative.replace(/\.tsx?$/, ''), file]
  }),
)

console.log('[build] lucide (js)')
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
    banner: `/**\n * @license @actview/lucide v${pkg.version} - ISC\n *\n * This source code is licensed under the ISC license.\n * See the LICENSE file in the root directory of this source tree.\n */`,
  })
} finally {
  await bundle.close()
}

const missingOutputs = sourceFiles
  .map((file) => {
    const relative = path
      .relative(srcRoot, file)
      .replaceAll(path.sep, '/')
    return path.join(esmOut, relative.replace(/\.tsx?$/, '.mjs'))
  })
  .filter((file) => !fs.existsSync(file))

if (missingOutputs.length > 0) {
  throw new Error(
    `[build] lucide: ${missingOutputs.length} module(s) missing, e.g. ${missingOutputs[0]}`,
  )
}

console.log('[build] lucide (types)')
const tscPath = require.resolve('typescript/lib/tsc.js')
execFileSync(
  process.execPath,
  [tscPath, '-p', path.join(pkgRoot, 'tsconfig.build.json')],
  { cwd: pkgRoot, stdio: 'inherit' },
)

// tsc 需要把根仓库的路径别名源码纳入程序；仅保留本包源码的声明产物。
const emittedTypes = path.join(
  typesTmp,
  'ecosystem',
  'lucide',
  'src',
)
if (!fs.existsSync(emittedTypes)) {
  throw new Error('[build] lucide: emitted declarations missing')
}
fs.cpSync(emittedTypes, typesOut, { recursive: true })
fs.rmSync(typesTmp, { recursive: true, force: true })

if (!fs.existsSync(typesOut)) {
  throw new Error('[build] lucide: declaration output missing')
}

console.log('[build] lucide done')
