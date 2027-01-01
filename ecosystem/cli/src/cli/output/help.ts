import pc from 'picocolors'

export function formatHelp(topic: 'init' | undefined, version: string): string {
  if (topic === 'init') return formatInitHelp()

  return [
    pc.bold(`ActView CLI v${version}`),
    '',
    '用法：',
    '  actview init [目录] [选项]',
    '  actview --help',
    '  actview --version',
    '',
    '命令：',
    '  init    创建 ActView 项目',
    '',
    '运行 actview init --help 查看 init 的选项。',
  ].join('\n')
}

function formatInitHelp(): string {
  return [
    pc.bold('actview init'),
    '',
    '用法：',
    '  actview init [目录] [选项]',
    '',
    '选项：',
    '  --router / --no-router          启用或禁用 @actview/router',
    '  --store / --no-store            启用或禁用 @actview/store',
    '  --pm <name>                     包管理器：npm | pnpm | yarn | bun',
    '  --install / --no-install        生成后是否安装依赖',
    '  -y, --yes                       非交互模式（router/store 需显式指定）',
    '  -f, --force                     目标目录非空时允许覆盖生成文件',
    '  -h, --help                      显示帮助',
    '',
    '说明：',
    '  交互模式会逐一询问 router 和 store；--yes 不会替用户回答这两项。',
    '  非交互模式请同时提供 --router/--no-router 与 --store/--no-store。',
  ].join('\n')
}

export function formatVersion(version: string): string {
  return version
}
