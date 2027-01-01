import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import jsxScopedPlugin from '@10coding/jsx-scoped'
import { actviewPlugin } from '@actview/compiler/vite'

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8'))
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
  id === 'actview'
  || id === '@actview/jsx'
  || id.startsWith('@actview/jsx/')
  || runtimeDependencies.some((dependency) => id === dependency || id.startsWith(`${dependency}/`))

fs.rmSync(dist, { recursive: true, force: true })

console.log('[build] shadcn (js + scoped css)')
await build({
  configFile: false,
  root: pkgRoot,
  logLevel: 'info',
  plugins: [
    jsxScopedPlugin({
      scopedAttr: (hash) => ['scopedId', `data-v-${hash}`],
    }),
    actviewPlugin(),
  ],
  build: {
    outDir: esmOut,
    emptyOutDir: true,
    target: 'es2023',
    minify: false,
    sourcemap: false,
    cssCodeSplit: false,
    lib: {
      entry: {
        index: path.join(srcRoot, 'index.ts'),
        button: path.join(srcRoot, 'button', 'index.ts'),
        dialog: path.join(srcRoot, 'dialog', 'index.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.mjs`,
      cssFileName: 'style',
    },
    rollupOptions: {
      external,
      output: {
        preserveModules: true,
        preserveModulesRoot: srcRoot,
        entryFileNames: '[name].mjs',
        chunkFileNames: 'chunks/[name]-[hash].mjs',
      },
    },
  },
})

const requiredOutputs = [
  'index.mjs',
  'button.mjs',
  'dialog.mjs',
  'style.css',
]
const missingOutputs = requiredOutputs
  .map((file) => path.join(esmOut, file))
  .filter((file) => !fs.existsSync(file))

if (missingOutputs.length > 0) {
  throw new Error(
    `[build] shadcn: ${missingOutputs.length} output(s) missing, e.g. ${missingOutputs[0]}`,
  )
}

console.log('[build] shadcn (types)')
const tscPath = require.resolve('typescript/lib/tsc.js')
execFileSync(
  process.execPath,
  [tscPath, '-p', path.join(pkgRoot, 'tsconfig.build.json')],
  { cwd: pkgRoot, stdio: 'inherit' },
)

const emittedTypes = path.join(
  typesTmp,
  'ecosystem',
  'shadcn',
  'components',
  'src',
)
if (!fs.existsSync(emittedTypes)) {
  throw new Error('[build] shadcn: emitted declarations missing')
}
fs.cpSync(emittedTypes, typesOut, { recursive: true })
fs.rmSync(typesTmp, { recursive: true, force: true })

if (!fs.existsSync(path.join(typesOut, 'index.d.ts'))) {
  throw new Error('[build] shadcn: declaration output missing')
}

console.log('[build] shadcn done')
