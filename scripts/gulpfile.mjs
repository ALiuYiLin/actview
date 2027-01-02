import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import gulp from 'gulp'

const { series } = gulp
const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)

// 依赖顺序：叶子包在前，门面包 actview 最后
const packages = [
  ['shared', 'packages/shared'],
  ['jsx', 'packages/jsx'],
  ['reactivity', 'packages/reactivity'],
  ['runtime-core', 'packages/runtime-core'],
  ['runtime-dom', 'packages/runtime-dom'],
  ['server-renderer', 'packages/server-renderer'],
  ['components', 'packages/components'],
  ['compiler', 'packages/compiler'],
  ['actview', 'packages/actview'],
  ['lucide', 'ecosystem/lucide'],
  ['reka-ui', 'ecosystem/reka-ui'],
  ['shadcn-theme', 'ecosystem/shadcn/theme', 'scripts/build.mjs'],
  ['shadcn', 'ecosystem/shadcn/components'],
  ['shadcn-cli', 'ecosystem/shadcn/cli'],
  ['store', 'ecosystem/store'],
  ['router', 'ecosystem/router'],
  ['cli', 'ecosystem/cli'],
]

const makeTask = (name, dir, entry = 'build/index.mjs') => {
  const task = (done) => {
    const cwd = path.join(repoRoot, dir)
    execFileSync(process.execPath, [entry], {
      cwd,
      stdio: 'inherit',
    })
    done()
  }
  task.displayName = `build:${name}`
  return task
}

export const build = series(
  ...packages.map(([name, dir, entry]) => makeTask(name, dir, entry)),
)
export default build
