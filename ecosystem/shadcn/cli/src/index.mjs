import path from 'node:path'
import { parseArgs } from 'node:util'
import { addComponent, resolveAvailableThemes } from './add.mjs'
import { initTheme } from './init.mjs'
import { components, DEFAULT_THEME } from './registry.mjs'

const help = `shadcn-actview

用法：
  shadcn-actview init [--theme <name>] [--cwd <dir>] [--force]
  shadcn-actview add <component> [--theme <name>] [--cwd <dir>] [--force]
  shadcn-actview list
  shadcn-actview --help

组件：${Object.keys(components).join(', ')}
默认主题：${DEFAULT_THEME}
`

function printFiles(files, cwd) {
  for (const file of files) {
    console.log(`  ${path.relative(cwd, file).replaceAll('\\', '/')}`)
  }
}

function normalizeCwd(value) {
  return value ? path.resolve(value) : process.cwd()
}

function parseOptions(args) {
  return parseArgs({
    args,
    allowPositionals: true,
    options: {
      theme: { type: 'string', short: 't' },
      cwd: { type: 'string' },
      force: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  })
}

export async function run(argv) {
  const [command, ...args] = argv
  if (!command || command === '--help' || command === '-h') {
    console.log(help)
    return
  }

  if (command === 'list') {
    const themes = await resolveAvailableThemes()
    console.log(`组件：${Object.keys(components).join(', ')}`)
    console.log(`主题：${themes.join(', ')}`)
    return
  }

  const parsed = parseOptions(args)
  if (parsed.values.help) {
    console.log(help)
    return
  }

  const cwd = normalizeCwd(parsed.values.cwd)
  const theme = parsed.values.theme ?? DEFAULT_THEME
  const force = parsed.values.force === true

  if (command === 'init') {
    const result = await initTheme({ theme, cwd, force })
    console.log(`已准备主题 ${result.theme}：`)
    printFiles(result.files, cwd)
    return
  }

  if (command === 'add') {
    const name = parsed.positionals[0]
    if (!name) throw new Error('请提供组件名，例如：add button')
    const result = await addComponent(name, { theme, cwd, force })
    console.log(`已添加 ${result.component}（主题 ${result.theme}）：`)
    printFiles(result.files, cwd)
    console.log(`请确保项目已安装：${result.dependencies.join(', ')}`)
    return
  }

  throw new Error(`未知命令 "${command}"。使用 --help 查看用法。`)
}
