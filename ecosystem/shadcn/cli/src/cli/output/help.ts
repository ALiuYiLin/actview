import pc from 'picocolors'
import {
  DEFAULT_STYLE,
  listComponentNames,
} from '../../domain/index.ts'
import type { HelpTopic } from '../parser/index.ts'

export function formatVersion(version: string): string {
  return version
}

export function formatHelp(topic?: HelpTopic, version?: string): string {
  const title = version ? `shadcn-actview ${version}` : 'shadcn-actview'
  const components = listComponentNames().join(', ')

  if (topic === 'add') {
    return [
      `${pc.bold('用法：')}shadcn-actview add <component> [选项]`,
      '',
      `组件：${components}`,
      '主题配置读取自项目根目录的 components.json。',
      '',
      pc.bold('选项：'),
      '  -f, --force               覆盖已存在的组件文件',
      '      --overwrite-theme     按当前配置重建已存在的 theme.css',
      '  -h, --help                查看帮助',
      '',
      '首次使用请先执行 shadcn-actview init。',
    ].join('\n')
  }

  if (topic === 'init') {
    return [
      `${pc.bold('用法：')}shadcn-actview init [选项]`,
      '',
      `默认样式：${DEFAULT_STYLE}`,
      '',
      pc.bold('选项：'),
      '  -s, --style <name>         组件样式',
      '  -t, --theme <name>         强调色',
      '      --base-color <name>    基础中性色',
      '      --chart-color <name>   图表色',
      '      --font <name>          正文字体',
      '      --heading <name>       标题字体',
      '      --radius <name>        圆角',
      '      --overwrite-theme      按新配置重建已存在的 theme.css',
      '  -h, --help                 查看帮助',
      '',
      '写入 components.json，并生成缺失的 theme.css。',
    ].join('\n')
  }

  if (topic === 'list') {
    return [
      `${pc.bold('用法：')}shadcn-actview list`,
      '',
      '列出可复制的组件和已构建的主题。',
    ].join('\n')
  }

  return [
    pc.bold(title),
    '',
    pc.bold('用法：'),
    '  shadcn-actview init [样式与主题选项] [--overwrite-theme]',
    '  shadcn-actview add <component> [--force] [--overwrite-theme]',
    '  shadcn-actview list',
    '  shadcn-actview --help',
    '  shadcn-actview --version',
    '',
    pc.bold('命令：'),
    '  init   写入 components.json 并准备主题 tokens',
    '  add    按 components.json 复制组件 TSX、组件 CSS 与主题 tokens',
    '  list   列出组件与主题',
    '',
    `组件：${components}`,
    `默认样式：${DEFAULT_STYLE}`,
    '',
    pc.bold('init 的样式与主题选项：'),
    '  --style <name>       组件结构样式',
    '  --base-color <name>  基础中性色',
    '  --theme <name>       强调色',
    '  --chart-color <name> 图表色',
    '  --font <name>        正文字体',
    '  --heading <name>     标题字体',
    '  --radius <name>      圆角',
    '',
    '路径别名从 components.json 的 aliases 读取，并通过 tsconfig.json 或 jsconfig.json 解析。',
  ].join('\n')
}
