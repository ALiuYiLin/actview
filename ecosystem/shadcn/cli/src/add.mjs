import path from 'node:path'
import {
  pathExists,
  readRequired,
  resolvePackageRoot,
  writeFileSafe,
} from './filesystem.mjs'
import { components, DEFAULT_THEME } from './registry.mjs'

async function resolveThemeFiles(theme) {
  const themeRoot = resolvePackageRoot('@actview/shadcn-theme')
  const componentDir = path.join(themeRoot, 'dist', 'components', theme)
  const tokensFile = path.join(themeRoot, 'dist', 'tokens', `${theme}.css`)
  const themeFile = path.join(themeRoot, 'dist', 'themes', `${theme}.css`)

  if (!(await pathExists(themeFile))) {
    const available = await resolveAvailableThemes()
    throw new Error(
      `主题 "${theme}" 不存在。可用主题：${available.join(', ')}`,
    )
  }

  return { componentDir, tokensFile }
}

export async function resolveAvailableThemes() {
  const themeRoot = resolvePackageRoot('@actview/shadcn-theme')
  const fs = await import('node:fs/promises')
  const entries = await fs.readdir(path.join(themeRoot, 'dist', 'themes'))
  return entries
    .filter((file) => file.endsWith('.css'))
    .map((file) => path.basename(file, '.css'))
    .sort()
}

export async function addComponent(name, options = {}) {
  const spec = components[name]
  if (!spec) {
    throw new Error(
      `未知组件 "${name}"。可用组件：${Object.keys(components).join(', ')}`,
    )
  }

  const theme = options.theme ?? DEFAULT_THEME
  const cwd = path.resolve(options.cwd ?? process.cwd())
  const force = options.force === true
  const componentRoot = resolvePackageRoot('@actview/shadcn')
  const { componentDir, tokensFile } = await resolveThemeFiles(theme)

  const sourceFile = path.join(
    componentRoot,
    'src',
    spec.sourceDir,
    spec.file,
  )
  const source = await readRequired(sourceFile)
  const componentCss = await readRequired(
    path.join(componentDir, `${name}.css`),
  )
  const tokensCss = await readRequired(tokensFile)

  const targetDir = path.join(cwd, 'components')
  const targetTsx = path.join(targetDir, `${name}.tsx`)
  const targetCss = path.join(targetDir, spec.css)
  const targetTheme = path.join(targetDir, 'theme.css')
  const created = []

  const tsx = `import './${spec.css}'\n${source}`
  await writeFileSafe(targetTsx, tsx, force)
  created.push(targetTsx)

  const css = `@import './theme.css';\n\n${componentCss}`
  await writeFileSafe(targetCss, css, force)
  created.push(targetCss)

  if (!(await pathExists(targetTheme))) {
    await writeFileSafe(targetTheme, tokensCss, false)
    created.push(targetTheme)
  } else if (force) {
    await writeFileSafe(targetTheme, tokensCss, true)
    created.push(targetTheme)
  }

  return {
    component: name,
    theme,
    files: created,
    dependencies: spec.dependencies,
  }
}
