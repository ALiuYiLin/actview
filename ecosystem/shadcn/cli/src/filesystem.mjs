import fs from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

export function resolvePackageRoot(name) {
  return path.dirname(require.resolve(`${name}/package.json`))
}

export async function pathExists(file) {
  try {
    await fs.access(file)
    return true
  } catch {
    return false
  }
}

export async function readRequired(file) {
  try {
    return await fs.readFile(file, 'utf8')
  } catch {
    throw new Error(`缺少构建产物或组件模板：${file}`)
  }
}

export async function writeFileSafe(file, content, force) {
  await fs.mkdir(path.dirname(file), { recursive: true })
  try {
    await fs.writeFile(file, content, {
      encoding: 'utf8',
      flag: force ? 'w' : 'wx',
    })
  } catch (error) {
    if (error.code === 'EEXIST') {
      throw new Error(`目标文件已存在，使用 --force 覆盖：${file}`)
    }
    throw error
  }
}
