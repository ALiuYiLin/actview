import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { builtinModules } from 'node:module'
import { rollup } from 'rollup'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import esbuild from 'rollup-plugin-esbuild'

const packageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const distDir = path.join(packageRoot, 'dist')
const binFile = path.join(distDir, 'bin', 'actview.js')
const pkg = JSON.parse(
  await fs.readFile(path.join(packageRoot, 'package.json'), 'utf8'),
)

const externalPackages = new Set(Object.keys(pkg.dependencies ?? {}))
const external = (id) =>
  id.startsWith('node:') ||
  builtinModules.includes(id) ||
  externalPackages.has(id) ||
  [...externalPackages].some((name) => id.startsWith(`${name}/`))

await fs.rm(distDir, { recursive: true, force: true })

console.log('[build] cli')
const bundle = await rollup({
  input: path.join(packageRoot, 'src/bin/actview.ts'),
  external,
  plugins: [
    nodeResolve({
      extensions: ['.ts', '.tsx', '.mjs', '.js', '.json'],
      preferBuiltins: true,
    }),
    esbuild({ target: 'node22' }),
  ],
})

try {
  await bundle.write({
    file: binFile,
    format: 'es',
    sourcemap: false,
  })
} finally {
  await bundle.close()
}

const binSource = await fs.readFile(binFile, 'utf8')
if (!binSource.startsWith('#!')) {
  await fs.writeFile(binFile, `#!/usr/bin/env node\n${binSource}`)
}
await fs.chmod(binFile, 0o755)

await fs.mkdir(path.join(distDir, 'config'), { recursive: true })
await fs.copyFile(
  path.join(packageRoot, 'src/config/versions.json'),
  path.join(distDir, 'config/versions.json'),
)

console.log('[build] cli done')
