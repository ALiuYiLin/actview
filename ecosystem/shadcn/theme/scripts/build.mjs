import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import * as sass from 'sass'
import less from 'less'
import postcssConfig from '../postcss.config.mjs'

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const stylesRoot = path.join(pkgRoot, 'styles')
const tokensRoot = path.join(pkgRoot, 'tokens')
const presetsRoot = path.join(pkgRoot, 'presets')
const distRoot = path.join(pkgRoot, 'dist')
const componentExtensions = new Set(['.css', '.scss', '.less'])
const layerOrder = '@layer sd.tokens, sd.components, sd.overrides;'
const tokenCategories = [
  'base-colors',
  'accents',
  'charts',
  'fonts',
  'headings',
  'radius',
]
const compiled = new Map()

function wrapLayer(name, css) {
  return `@layer ${name} {\n${css.trim()}\n}\n`
}

function readSource(file) {
  return fs.readFileSync(file, 'utf8')
}

async function compileSource(file) {
  if (compiled.has(file)) return compiled.get(file)
  const extension = path.extname(file)
  let css

  if (extension === '.scss') {
    css = sass.compile(file, { style: 'expanded' }).css
  } else if (extension === '.less') {
    css = (await less.render(readSource(file), { filename: file })).css
  } else if (extension === '.css') {
    css = readSource(file)
  } else {
    throw new Error(`[shadcn-theme] unsupported style file: ${file}`)
  }

  const result = await postcss(postcssConfig.plugins).process(css, {
    from: file,
    map: false,
  })
  compiled.set(file, result.css)
  return result.css
}

function collectComponents(styleDir) {
  const componentsDir = path.join(styleDir, 'components')
  if (!fs.existsSync(componentsDir)) return []

  const byName = new Map()
  for (const entry of fs.readdirSync(componentsDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue
    const extension = path.extname(entry.name)
    if (!componentExtensions.has(extension)) continue
    const name = path.basename(entry.name, extension)
    if (byName.has(name)) {
      throw new Error(
        `[shadcn-theme] component "${name}" has multiple style sources in ${componentsDir}`,
      )
    }
    byName.set(name, path.join(componentsDir, entry.name))
  }
  return [...byName.entries()].sort(([a], [b]) => a.localeCompare(b))
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content, 'utf8')
}

function collectTokenGroup(group) {
  const dir = path.join(tokensRoot, group)
  if (!fs.existsSync(dir)) {
    throw new Error(`[shadcn-theme] missing token group: ${group}`)
  }
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.css'))
    .map((entry) => path.basename(entry.name, '.css'))
    .sort()
}

function requireFile(file, hint) {
  if (!fs.existsSync(file)) {
    throw new Error(`[shadcn-theme] ${hint}: ${file}`)
  }
  return file
}

fs.rmSync(distRoot, { recursive: true, force: true })
fs.mkdirSync(distRoot, { recursive: true })

const styles = fs
  .readdirSync(stylesRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()

for (const style of styles) {
  const components = collectComponents(path.join(stylesRoot, style))
  for (const [name, file] of components) {
    const css = await compileSource(file)
    const output = `${layerOrder}\n\n${wrapLayer('sd.components', css)}`
    write(path.join(distRoot, 'styles', style, `${name}.css`), output)
  }
  console.log(`[build] style ${style}: ${components.length} component(s)`)
}

const sharedTokens = await compileSource(
  requireFile(path.join(tokensRoot, 'shared.css'), 'missing shared tokens'),
)
write(
  path.join(distRoot, 'tokens', 'shared.css'),
  `${layerOrder}\n\n${wrapLayer('sd.tokens', sharedTokens)}`,
)

for (const group of tokenCategories) {
  for (const name of collectTokenGroup(group)) {
    const source = path.join(tokensRoot, group, `${name}.css`)
    const css = await compileSource(source)
    write(
      path.join(distRoot, 'tokens', group, `${name}.css`),
      `${layerOrder}\n\n${wrapLayer('sd.tokens', css)}`,
    )
  }
}

const presetFiles = fs
  .readdirSync(presetsRoot, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
  .map((entry) => entry.name)
  .sort()

for (const presetFile of presetFiles) {
  const presetName = path.basename(presetFile, '.json')
  const preset = JSON.parse(
    readSource(path.join(presetsRoot, presetFile)),
  )
  const styleDir = path.join(stylesRoot, preset.style)
  if (!fs.existsSync(styleDir)) {
    throw new Error(
      `[shadcn-theme] preset "${presetName}" references unknown style "${preset.style}"`,
    )
  }

  const tokenFiles = [
    requireFile(path.join(tokensRoot, 'shared.css'), 'missing shared tokens'),
    requireFile(
      path.join(tokensRoot, 'base-colors', `${preset.baseColor}.css`),
      `preset "${presetName}" references unknown baseColor "${preset.baseColor}"`,
    ),
    requireFile(
      path.join(tokensRoot, 'accents', `${preset.theme}.css`),
      `preset "${presetName}" references unknown theme "${preset.theme}"`,
    ),
    requireFile(
      path.join(tokensRoot, 'charts', `${preset.chartColor}.css`),
      `preset "${presetName}" references unknown chartColor "${preset.chartColor}"`,
    ),
    requireFile(
      path.join(tokensRoot, 'fonts', `${preset.font}.css`),
      `preset "${presetName}" references unknown font "${preset.font}"`,
    ),
    requireFile(
      path.join(tokensRoot, 'headings', `${preset.heading}.css`),
      `preset "${presetName}" references unknown heading "${preset.heading}"`,
    ),
    requireFile(
      path.join(tokensRoot, 'radius', `${preset.radius}.css`),
      `preset "${presetName}" references unknown radius "${preset.radius}"`,
    ),
  ]

  const tokenCss = (
    await Promise.all(tokenFiles.map((file) => compileSource(file)))
  ).join('\n')
  const components = collectComponents(styleDir)
  const componentCss = (
    await Promise.all(components.map(([, file]) => compileSource(file)))
  ).join('\n')
  const bundle = [
    layerOrder,
    wrapLayer('sd.tokens', tokenCss),
    wrapLayer('sd.components', componentCss),
  ].join('\n')
  write(path.join(distRoot, 'themes', `${presetName}.css`), `${bundle}\n`)
  write(
    path.join(distRoot, 'presets', `${presetName}.json`),
    `${JSON.stringify(preset, null, 2)}\n`,
  )
  console.log(`[build] preset ${presetName}`)
}

console.log('[build] shadcn-theme done')
