import fs from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'
import type { ComponentSourceProvider } from '../../application/index.ts'
import { getComponentSpec } from '../../domain/index.ts'
import type { ComponentName } from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'

const require = createRequire(import.meta.url)

function resolvePackageRoot(name: string): string {
  try {
    return path.dirname(require.resolve(`${name}/package.json`))
  } catch (error) {
    throw new CliError(`无法解析依赖包：${name}`, {
      code: 'PACKAGE_NOT_FOUND',
      hint: '请确认 CLI 的依赖已正确安装。',
      cause: error,
    })
  }
}

async function readRequired(file: string, hint: string): Promise<string> {
  try {
    return await fs.readFile(file, 'utf8')
  } catch (error) {
    throw new CliError(`缺少构建产物或组件模板：${file}`, {
      code: 'MISSING_ARTIFACT',
      hint,
      cause: error,
    })
  }
}

export class PackageComponentSourceProvider
  implements ComponentSourceProvider
{
  async listThemes(): Promise<readonly string[]> {
    const root = resolvePackageRoot('@actview/shadcn-theme')
    try {
      const entries = await fs.readdir(path.join(root, 'dist', 'themes'))
      return entries
        .filter((file) => file.endsWith('.css'))
        .map((file) => path.basename(file, '.css'))
        .sort()
    } catch (error) {
      throw new CliError('缺少主题构建产物', {
        code: 'MISSING_THEME_BUILD',
        hint: '请先运行 pnpm shadcn:build。',
        cause: error,
      })
    }
  }

  async readComponentSource(component: ComponentName): Promise<string> {
    const root = resolvePackageRoot('@actview/shadcn')
    const spec = getComponentSpec(component)
    return readRequired(
      path.join(root, 'src', spec.sourceDir, spec.file),
      '请确认 @actview/shadcn 包包含 src 模板目录。',
    )
  }

  async readThemeComponentCss(
    theme: string,
    component: ComponentName,
  ): Promise<string> {
    const root = resolvePackageRoot('@actview/shadcn-theme')
    return readRequired(
      path.join(root, 'dist', 'components', theme, `${component}.css`),
      '请先运行 pnpm shadcn:build。',
    )
  }

  async readThemeTokens(theme: string): Promise<string> {
    const root = resolvePackageRoot('@actview/shadcn-theme')
    return readRequired(
      path.join(root, 'dist', 'tokens', `${theme}.css`),
      '请先运行 pnpm shadcn:build。',
    )
  }
}
