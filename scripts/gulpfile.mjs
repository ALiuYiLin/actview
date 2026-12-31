import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import gulp from 'gulp'

const { series } = gulp
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// 依赖顺序：叶子包在前，门面包 actview 最后
const packageDirs = [
  'shared',
  'jsx',
  'reactivity',
  'runtime-core',
  'runtime-dom',
  'server-renderer',
  'components',
  'compiler',
  'actview',
]

const makeTask = (dir) => {
  const task = (done) => {
    const cwd = path.join(repoRoot, 'packages', dir)
    execFileSync(process.execPath, ['build/index.mjs'], {
      cwd,
      stdio: 'inherit',
    })
    done()
  }
  task.displayName = `build:${dir}`
  return task
}

export const build = series(...packageDirs.map(makeTask))
export default build
