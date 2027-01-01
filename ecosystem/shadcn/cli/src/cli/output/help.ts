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
      `默认样式：${DEFAULT_STYLE}`,
      '',
      pc.bold('选项：'),
      '  -s, --style <name>       组件样式（luma / lyra / sera）',
      '  -t, --theme <name>       强调色（neutral / violet / emerald / blue / rust）',
      '      --base-color <name>  基础中性色',
      '      --chart-color <name> 图表色',
      '      --font <name>        正文字体',
      '      --heading <name>     标题字体',
      '      --radius <name>      圆角',
      '  -f, --force          覆盖已存在的组件文件',
      '  -h, --help           查看帮助',
    ].join('\n')
  }

  if (topic === 'init') {
    return [
      `${pc.bold('用法：')}shadcn-actview init [选项]`,
      '',
      `默认样式：${DEFAULT_STYLE}`,
      '',
      pc.bold('选项：'),
      '  -s, --style <name>       组件样式',
      '  -t, --theme <name>       强调色',
      '      --base-color <name>  基础中性色',
      '      --chart-color <name> 图表色',
      '      --font <name>        正文字体',
      '      --heading <name>     标题字体',
      '      --radius <name>      圆角',
      '  -f, --force          覆盖已存在的 components/theme.css',
      '  -h, --help           查看帮助',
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
    '  shadcn-actview init [样式与主题选项] [--force]',
    '  shadcn-actview add <component> [样式与主题选项] [--force]',
    '  shadcn-actview list',
    '  shadcn-actview --help',
    '  shadcn-actview --version',
    '',
    pc.bold('命令：'),
    '  init   准备主题 tokens',
    '  add    复制组件 TSX、组件 CSS 与主题 tokens',
    '  list   列出组件与主题',
    '',
    `组件：${components}`,
    `默认样式：${DEFAULT_STYLE}`,
    '',
    pc.bold('样式与主题：'),
    '  --style <name>       组件结构样式',
    '  --base-color <name>  基础中性色',
    '  --theme <name>       强调色',
    '  --chart-color <name> 图表色',
    '  --font <name>        正文字体',
    '  --heading <name>     标题字体',
    '  --radius <name>      圆角',
  ].join('\n')
}
