import path from 'node:path'
import {
  pathExists,
  readRequired,
  resolvePackageRoot,
  writeFileSafe,
} from './filesystem.mjs'
import { DEFAULT_THEME } from './registry.mjs'
import { resolveAvailableThemes } from './add.mjs'

export async function initTheme(options = {}) {
  const theme = options.theme ?? DEFAULT_THEME
  const cwd = path.resolve(options.cwd ?? process.cwd())
  const force = options.force === true
  const themeRoot = resolvePackageRoot('@actview/shadcn-theme')
  const tokensFile = path.join(themeRoot, 'dist', 'tokens', `${theme}.css`)

  if (!(await pathExists(path.join(themeRoot, 'dist', 'themes', `${theme}.css`)))) {
    const available = await resolveAvailableThemes()
    throw new Error(
      `主题 "${theme}" 不存在。可用主题：${available.join(', ')}`,
    )
  }

  const target = path.join(cwd, 'components', 'theme.css')
  await writeFileSafe(target, await readRequired(tokensFile), force)

  return { theme, files: [target] }
}
