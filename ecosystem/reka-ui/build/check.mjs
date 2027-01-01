import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import esbuild from 'esbuild'

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8'))

const BANNED_PACKAGE_PATTERNS = [
  /^vue$/,
  /^@vue\//,
  /^@vueuse\//,
  /^@floating-ui\/vue$/,
  /^@tanstack\/vue-virtual$/,
  /^nuxt$/,
  /^@nuxt\//,
]

const FAMILIES = {
  dialog: { directory: 'Dialog', budgetKB: 30 },
  tabs: { directory: 'Tabs', budgetKB: 15 },
  checkbox: { directory: 'Checkbox', budgetKB: 8 },
}

const FAMILY_ENTRIES = {
  dialog:
    "export { DialogRoot, DialogTrigger, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogDescription, DialogClose } from '@actview/reka-ui/dialog'",
  tabs:
    "export { TabsRoot, TabsList, TabsTrigger, TabsContent } from '@actview/reka-ui/tabs'",
  checkbox:
    "export { CheckboxRoot, CheckboxIndicator } from '@actview/reka-ui/checkbox'",
}

const FRAMEWORK_EXTERNALS = [
  'actview',
  '@actview/jsx',
  '@actview/jsx/*',
  '@actview/reactivity',
  '@actview/reactivity/*',
  '@actview/runtime-core',
  '@actview/runtime-core/*',
  '@actview/runtime-dom',
  '@actview/runtime-dom/*',
  '@actview/shared',
  '@actview/shared/*',
  '@actview/components',
  '@actview/components/*',
  '@actview/server-renderer',
  '@actview/server-renderer/*',
]

function assert(condition, message) {
  if (!condition) throw new Error(`[check] ${message}`)
}

function isBannedPackage(specifier) {
  return BANNED_PACKAGE_PATTERNS.some((pattern) => pattern.test(specifier))
}

function importSpecifiers(code) {
  const specifiers = []
  const pattern =
    /(?:from\s*|import\s*\(\s*|require\s*\(\s*)['"]([^'"]+)['"]/g
  let match
  while ((match = pattern.exec(code)) !== null) specifiers.push(match[1])
  return specifiers
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkFiles(full, out)
    else out.push(full)
  }
  return out
}

function checkDependencyPolicy() {
  const runtimeFields = [
    'dependencies',
    'optionalDependencies',
    'peerDependencies',
  ]
  for (const field of runtimeFields) {
    for (const name of Object.keys(pkg[field] ?? {})) {
      assert(!isBannedPackage(name), `banned ${field} entry: ${name}`)
    }
  }
  assert(
    Object.keys(pkg.dependencies ?? {}).length === 0,
    'P1 must not add runtime dependencies; update the explicit policy first',
  )
  assert(
    Object.keys(pkg.optionalDependencies ?? {}).length === 0,
    'P1 must not add optional runtime dependencies',
  )
  const peers = Object.keys(pkg.peerDependencies ?? {}).sort()
  assert(
    peers.length === 2 &&
      peers[0] === '@actview/jsx' &&
      peers[1] === 'actview',
    `unexpected peerDependencies: ${peers.join(', ')}`,
  )

  const files = [
    ...walkFiles(path.join(pkgRoot, 'src')),
    ...walkFiles(path.join(pkgRoot, 'dist', 'esm')),
    ...walkFiles(path.join(pkgRoot, 'dist', 'types')),
  ]
  for (const file of files) {
    const code = fs.readFileSync(file, 'utf8')
    for (const specifier of importSpecifiers(code)) {
      assert(
        !isBannedPackage(specifier),
        `banned import "${specifier}" in ${path.relative(pkgRoot, file)}`,
      )
    }
  }
  console.log('[check] dependency and import policy ok')
}

function checkArtifacts() {
  const required = [
    'dist/esm/index.mjs',
    'dist/types/index.d.ts',
    'dist/types/Dialog/index.d.ts',
    'dist/types/Tabs/index.d.ts',
    'dist/types/Checkbox/index.d.ts',
    'README.md',
    'LICENSE',
  ]
  for (const relative of required) {
    assert(
      fs.existsSync(path.join(pkgRoot, relative)),
      `missing build artifact: ${relative}`,
    )
  }
  for (const [name, family] of Object.entries(FAMILIES)) {
    assert(
      pkg.exports?.[`./${name}`] === `./src/${family.directory}/index.ts`,
      `source export for ${name} is not wired`,
    )
    assert(
      pkg.publishConfig?.exports?.[`./${name}`]?.import ===
        `./dist/esm/${family.directory}/index.mjs`,
      `published ESM export for ${name} is not wired`,
    )
    assert(
      pkg.publishConfig?.exports?.[`./${name}`]?.types ===
        `./dist/types/${family.directory}/index.d.ts`,
      `published type export for ${name} is not wired`,
    )
  }
  assert(pkg.sideEffects === false, 'package must declare sideEffects: false')
  assert(pkg.type === 'module', 'package must be ESM')
  console.log('[check] build artifacts and export map ok')
}

function checkPublishManifest() {
  const raw = execSync('npm pack --dry-run --json --ignore-scripts', {
    cwd: pkgRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const report = JSON.parse(raw)
  const pack = report[0]
  assert(pack && Array.isArray(pack.files), 'npm pack returned no file list')

  const allowedExact = new Set(['package.json', 'README.md', 'LICENSE'])
  for (const file of pack.files) {
    const relative = file.path.replaceAll('\\', '/')
    assert(
      allowedExact.has(relative) || relative.startsWith('dist/'),
      `unexpected file in publish manifest: ${relative}`,
    )
    assert(!relative.endsWith('.map'), `source map published: ${relative}`)
  }
  for (const required of [
    'package.json',
    'README.md',
    'LICENSE',
    'dist/esm/index.mjs',
    'dist/types/index.d.ts',
  ]) {
    assert(
      pack.files.some((file) => file.path.replaceAll('\\', '/') === required),
      `publish manifest is missing ${required}`,
    )
  }
  console.log(
    `[check] publish manifest ok: ${pack.files.length} files, ${(pack.size / 1024).toFixed(1)} KB packed`,
  )
}

function installedPackage(tempRoot) {
  const installedRoot = path.join(
    tempRoot,
    'node_modules',
    '@actview',
    'reka-ui',
  )
  fs.mkdirSync(installedRoot, { recursive: true })
  fs.cpSync(path.join(pkgRoot, 'dist'), path.join(installedRoot, 'dist'), {
    recursive: true,
  })
  const installedPkg = {
    name: pkg.name,
    version: pkg.version,
    type: pkg.type,
    sideEffects: pkg.sideEffects,
    main: pkg.publishConfig.main,
    module: pkg.publishConfig.module,
    types: pkg.publishConfig.types,
    exports: pkg.publishConfig.exports,
    peerDependencies: pkg.peerDependencies,
    dependencies: pkg.dependencies ?? {},
  }
  fs.writeFileSync(
    path.join(installedRoot, 'package.json'),
    `${JSON.stringify(installedPkg, null, 2)}\n`,
  )
  return tempRoot
}

async function bundleConsumer(code, resolveDir) {
  return esbuild.build({
    stdin: {
      contents: code,
      resolveDir,
      sourcefile: 'consumer-entry.js',
      loader: 'js',
    },
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    write: false,
    minify: true,
    treeShaking: true,
    metafile: true,
    outfile: 'consumer-out.js',
    external: FRAMEWORK_EXTERNALS,
    nodePaths: [path.join(pkgRoot, '..', '..', 'node_modules')],
    logLevel: 'silent',
  })
}

function gzipBytes(text) {
  return zlib.gzipSync(Buffer.from(text), { level: 9 }).length
}

function familyNamesFromInputs(metafile) {
  const families = new Set()
  for (const [input, info] of Object.entries(metafile.inputs)) {
    if (!(info.bytesInOutput > 0)) continue
    const normalized = input.replaceAll('\\', '/')
    const match = normalized.match(
      /node_modules\/@actview\/reka-ui\/dist\/esm\/([^/]+)\//,
    )
    if (match && match[1] !== 'internal') families.add(match[1])
  }
  return families
}

function assertNoForeignInputs(metafile, allowedDirectory, label) {
  for (const [input, info] of Object.entries(metafile.inputs)) {
    if (!(info.bytesInOutput > 0)) continue
    const normalized = input.replaceAll('\\', '/')
    assert(
      !/node_modules\/(?:vue|@vue|@vueuse|@floating-ui\/vue|@tanstack\/vue-virtual|nuxt|@nuxt)\//.test(
        normalized,
      ),
      `${label} pulled in a Vue-ecosystem module: ${normalized}`,
    )
  }
  const families = familyNamesFromInputs(metafile)
  const foreign = [...families].filter(
    (family) => family !== allowedDirectory,
  )
  assert(
    foreign.length === 0,
    `${label} pulled in unrelated families: ${foreign.join(', ')}`,
  )
}

async function checkBundles() {
  const tempRoot = fs.mkdtempSync(
    path.join(os.tmpdir(), 'actview-reka-ui-check-'),
  )
  const measurements = {}
  try {
    installedPackage(tempRoot)

    for (const [name, family] of Object.entries(FAMILIES)) {
      const result = await bundleConsumer(FAMILY_ENTRIES[name], tempRoot)
      const output = result.outputFiles[0]
      const gzipByteCount = gzipBytes(output.text)
      const gzipSize = gzipByteCount / 1024
      assert(
        gzipSize <= family.budgetKB,
        `${name} is ${gzipSize.toFixed(1)} KB gzip, budget is ${family.budgetKB} KB`,
      )
      assertNoForeignInputs(
        result.metafile,
        family.directory,
        `${name} family entry`,
      )
      console.log(
        `[check] ${name}: ${gzipSize.toFixed(2)} KB gzip (budget ${family.budgetKB} KB)`,
      )
      measurements[name] = {
        gzipBytes: gzipByteCount,
        gzipKB: Number(gzipSize.toFixed(2)),
        budgetKB: family.budgetKB,
      }
    }

    for (const [name, family] of Object.entries(FAMILIES)) {
      const rootName = {
        Checkbox: 'CheckboxRoot',
        Dialog: 'DialogRoot',
        Tabs: 'TabsRoot',
      }[family.directory]
      const result = await bundleConsumer(
        `export { ${rootName} } from '@actview/reka-ui'`,
        tempRoot,
      )
      assertNoForeignInputs(
        result.metafile,
        family.directory,
        `root import of ${rootName}`,
      )
      console.log(
        `[check] root tree-shaking isolates ${rootName} to ${family.directory}`,
      )
    }
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true })
  }
  return measurements
}

try {
  checkDependencyPolicy()
  checkArtifacts()
  checkPublishManifest()
  const measurements = await checkBundles()
  if (process.argv.includes('--update-baseline')) {
    fs.writeFileSync(
      path.join(pkgRoot, 'size-baseline.json'),
      `${JSON.stringify(
        {
          method:
            'Published-package consumer bundle via esbuild (bundle, minify, treeShaking; ActView peers external), gzip level 9.',
          entries: measurements,
        },
        null,
        2,
      )}\n`,
    )
    console.log('[check] size baseline updated')
  }
  console.log('[check] package verification passed')
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
