import { builtinModules } from 'node:module'
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { rollup } from 'rollup'
import esbuild from 'rollup-plugin-esbuild'
import dts from 'rollup-plugin-dts'

const pkgDir = process.cwd()
const pkg = JSON.parse(readFileSync(path.join(pkgDir, 'package.json'), 'utf8'))
const deps = new Set([
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
])

const external = (id) =>
  id.startsWith('node:') ||
  builtinModules.includes(id) ||
  [...deps].some((dep) => id === dep || id.startsWith(`${dep}/`))

const entries = [
  ['src/build/index.ts', 'dist/build/index.js'],
  ['src/runtime/index.tsx', 'dist/runtime/index.js'],
]

for (const [input, output] of entries) {
  const jsBundle = await rollup({
    input: path.join(pkgDir, input),
    external,
    plugins: [
      esbuild({
        target: 'es2020',
        jsx: 'automatic',
        jsxImportSource: '@actview/jsx',
      }),
    ],
  })
  await jsBundle.write({
    file: path.join(pkgDir, output),
    format: 'esm',
  })
  await jsBundle.close()

  const dtsBundle = await rollup({
    input: path.join(pkgDir, input),
    external,
    plugins: [dts({ respectExternal: true })],
  })
  await dtsBundle.write({
    file: path.join(pkgDir, output.replace(/\.js$/, '.d.ts')),
    format: 'esm',
  })
  await dtsBundle.close()
}

const distRuntime = path.join(pkgDir, 'dist/runtime')
mkdirSync(distRuntime, { recursive: true })
copyFileSync(
  path.join(pkgDir, 'src/runtime/style.css'),
  path.join(distRuntime, 'style.css'),
)
