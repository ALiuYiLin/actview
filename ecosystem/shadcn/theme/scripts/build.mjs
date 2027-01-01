import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import * as sass from 'sass'
import less from 'less'
import postcssConfig from '../postcss.config.mjs'

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const themesRoot = path.join(pkgRoot, 'themes')
const distRoot = path.join(pkgRoot, 'dist')
const componentExtensions = new Set(['.css', '.scss', '.less'])
const layerOrder = '@layer sd.tokens, sd.components, sd.overrides;'

function wrapLayer(name, css) {
  return `@layer ${name} {\n${css.trim()}\n}\n`
}

function readSource(file) {
  return fs.readFileSync(file, 'utf8')
}

async function compileSource(file) {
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
  return result.css
}

function collectComponents(themeDir) {
  const componentsDir = path.join(themeDir, 'components')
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

fs.rmSync(distRoot, { recursive: true, force: true })
fs.mkdirSync(distRoot, { recursive: true })

const themeDirs = fs
  .readdirSync(themesRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()

if (themeDirs.length === 0) {
  throw new Error('[shadcn-theme] no themes found')
}

for (const theme of themeDirs) {
  const themeDir = path.join(themesRoot, theme)
  const tokensFile = path.join(themeDir, 'tokens.css')
  if (!fs.existsSync(tokensFile)) {
    throw new Error(`[shadcn-theme] missing tokens.css for theme: ${theme}`)
  }

  const tokensCss = await compileSource(tokensFile)
  const components = collectComponents(themeDir)
  const bundleParts = [
    layerOrder,
    wrapLayer('sd.tokens', tokensCss),
  ]
  const tokensOutput = `${layerOrder}\n\n${wrapLayer('sd.tokens', tokensCss)}`
  write(path.join(distRoot, 'tokens', `${theme}.css`), tokensOutput)

  for (const [name, file] of components) {
    const css = await compileSource(file)
    const componentOutput = `${layerOrder}\n\n${wrapLayer('sd.components', css)}`
    write(path.join(distRoot, 'components', theme, `${name}.css`), componentOutput)
    bundleParts.push(wrapLayer('sd.components', css))
  }

  const bundle = `${bundleParts.join('\n')}\n`
  write(path.join(distRoot, 'themes', `${theme}.css`), bundle)

  const required = [
    path.join(distRoot, 'themes', `${theme}.css`),
    path.join(distRoot, 'tokens', `${theme}.css`),
    ...components.map(([name]) =>
      path.join(distRoot, 'components', theme, `${name}.css`)),
  ]
  for (const file of required) {
    if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
      throw new Error(`[shadcn-theme] missing build output: ${file}`)
    }
  }

  console.log(`[build] theme ${theme}: ${components.length} component(s)`)
}

console.log('[build] shadcn-theme done')
