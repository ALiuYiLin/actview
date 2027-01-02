import fs from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Alias, AliasOptions } from 'vite'

const PKG_ROOT = resolve(fileURLToPath(import.meta.url), '../..')

// Prefer a built client once one exists. During source-based development the
// built Node bundle still points back at src/client so `vitepress-actview`
// works before a separate client compilation step.
const builtClientPath = resolve(PKG_ROOT, 'client')
export const DIST_CLIENT_PATH = fs.existsSync(builtClientPath)
  ? builtClientPath
  : resolve(PKG_ROOT, '../src/client')
export const APP_PATH = join(DIST_CLIENT_PATH, 'app')
export const SHARED_PATH = join(DIST_CLIENT_PATH, 'shared')
export const DEFAULT_THEME_PATH = join(DIST_CLIENT_PATH, 'theme-default')

function clientEntry(relative: string): string {
  const ts = join(DIST_CLIENT_PATH, relative + '.ts')
  return fs.existsSync(ts) ? ts : join(DIST_CLIENT_PATH, relative + '.js')
}

// special virtual file. we can't directly import '/@siteData' because
// - it's not an actual file so we can't use tsconfig paths to redirect it
// - TS doesn't allow shimming a module that starts with '/'
export const SITE_DATA_ID = '@siteData'
export const SITE_DATA_REQUEST_PATH = '/' + SITE_DATA_ID

export function resolveAliases(root: string, ssr: boolean): AliasOptions {
  void root
  void ssr
  const aliases: Alias[] = [
    {
      find: /^vitepress$/,
      replacement: clientEntry('index'),
    },
    {
      find: /^vitepress\/theme$/,
      replacement: clientEntry('theme-default/index'),
    },
    {
      find: /^vitepress-actview$/,
      replacement: clientEntry('index'),
    },
    {
      find: /^vitepress-actview\/theme$/,
      replacement: clientEntry('theme-default/index'),
    },
  ]

  return aliases
}
