import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/
const DEV_ENV_RE = /^env:\s*['"]?dev['"]?\s*$/m

function collectMarkdownFiles(
  rootDir: string,
  dir: string,
  prefix: string,
  files: Array<{ file: string; relativePath: string }>,
): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (
      entry.name === 'node_modules' ||
      entry.name === 'dist' ||
      entry.name.startsWith('.')
    ) {
      continue
    }
    const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      collectMarkdownFiles(rootDir, fullPath, relativePath, files)
    } else if (entry.name.endsWith('.md')) {
      files.push({ file: fullPath, relativePath })
    }
  }
}

/**
 * 读取文档站中的 Markdown frontmatter，找出标记了 `env: dev` 的开发专用页面。
 * 返回相对文档根目录的路径，可直接用于 VitePress 的 srcExclude。
 */
export function findDevOnlyPages(rootDir: string): string[] {
  const files: Array<{ file: string; relativePath: string }> = []
  collectMarkdownFiles(rootDir, rootDir, '', files)

  return files
    .filter(({ file }) => {
      const source = readFileSync(file, 'utf8')
      const frontmatter = FRONTMATTER_RE.exec(source)
      return !!frontmatter && DEV_ENV_RE.test(frontmatter[1])
    })
    .map(({ relativePath }) => relativePath)
    .sort()
}
