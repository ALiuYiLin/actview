// 从 Lucide 上游仓库的 icons/*.json 与 categories/*.json 生成文档站数据。
// 用法：
//   node scripts/generate-docs-metadata.mjs <path-to-lucide-repository>
//
// 图标名称以本包 src/icons/index.ts 的导出为准，确保数据与图标快照一致。
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const lucideRepoArg = process.argv[2]

if (!lucideRepoArg) {
  console.error(
    'Usage: node scripts/generate-docs-metadata.mjs <path-to-lucide-repository>',
  )
  process.exit(1)
}

const pkgRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const lucideRoot = path.resolve(lucideRepoArg)
const iconsDir = path.join(lucideRoot, 'icons')
const categoriesDir = path.join(lucideRoot, 'categories')
const outputFile = path.join(pkgRoot, 'docs', 'data', 'icon-metadata.ts')

// Lucide 分类的中文标签。未列出的分类回退到上游英文标题。
const CATEGORY_LABELS = {
  accessibility: '无障碍',
  account: '账户与登录',
  animals: '动物',
  arrows: '箭头',
  buildings: '建筑',
  charts: '图表',
  communication: '沟通',
  connectivity: '连接',
  cursors: '光标',
  design: '设计',
  development: '编程与开发',
  devices: '设备',
  emoji: '表情',
  files: '文件',
  finance: '金融',
  'food-beverage': '餐饮',
  gaming: '游戏',
  home: '家居',
  layout: '布局',
  mail: '邮件',
  math: '数学',
  medical: '医疗',
  multimedia: '多媒体',
  nature: '自然',
  navigation: '导航与地点',
  notifications: '通知',
  people: '人物',
  photography: '摄影',
  science: '科学',
  seasons: '季节',
  security: '安全',
  shapes: '形状',
  shopping: '购物',
  social: '社交',
  sports: '运动',
  sustainability: '可持续',
  text: '文本格式',
  time: '时间与日历',
  tools: '工具',
  transportation: '交通',
  travel: '旅行',
  weather: '天气',
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function readLucideHead() {
  try {
    return execFileSync(
      'git',
      ['-C', lucideRoot, 'rev-parse', '--short', 'HEAD'],
      { encoding: 'utf8' },
    ).trim()
  } catch {
    return 'unknown'
  }
}

const categories = fs
  .readdirSync(categoriesDir)
  .filter((file) => file.endsWith('.json'))
  .map((file) => {
    const id = path.basename(file, '.json')
    const meta = readJson(path.join(categoriesDir, file))
    return {
      id,
      title: meta.title ?? id,
      label: CATEGORY_LABELS[id] ?? meta.title ?? id,
      icon: meta.icon ?? '',
    }
  })
  .sort((a, b) => a.title.localeCompare(b.title))

const categoryIds = new Set(categories.map((category) => category.id))

const iconIndexSource = fs.readFileSync(
  path.join(pkgRoot, 'src', 'icons', 'index.ts'),
  'utf8',
)
const exportNames = new Map()

for (const match of iconIndexSource.matchAll(
  /export\s*\{\s*default\s+as\s+(\w+)\s*\}\s*from\s*'\.\/([^']+)';/g,
)) {
  exportNames.set(match[2], match[1])
}

const metadataFiles = fs
  .readdirSync(iconsDir)
  .filter((file) => file.endsWith('.json'))
const metadataIds = new Set(
  metadataFiles.map((file) => path.basename(file, '.json')),
)

for (const [id] of exportNames) {
  if (!metadataIds.has(id)) {
    throw new Error(
      `缺少 Lucide 元数据：src/icons/${id}.ts 在 ${iconsDir} 中没有对应的 JSON`,
    )
  }
}

const icons = metadataFiles.map((file) => {
  const id = path.basename(file, '.json')
  const name = exportNames.get(id)

  if (!name) {
    throw new Error(
      `图标快照缺少导出：${file} 在 src/icons/index.ts 中没有对应的组件`,
    )
  }

  const meta = readJson(path.join(iconsDir, file))
  const iconCategories = Array.isArray(meta.categories) ? meta.categories : []
  const tags = Array.isArray(meta.tags) ? meta.tags : []

  for (const categoryId of iconCategories) {
    if (!categoryIds.has(categoryId)) {
      throw new Error(`图标 ${id} 使用了未知分类：${categoryId}`)
    }
  }

  return { name, categories: iconCategories, tags }
})

icons.sort((a, b) => a.name.localeCompare(b.name))

const lines = [
  '// 此文件由 scripts/generate-docs-metadata.mjs 生成，请勿手工编辑。',
  `// 数据来源：Lucide workspace HEAD ${readLucideHead()} 的 icons/*.json 与 categories/*.json。`,
  '',
  'export interface LucideCategoryMeta {',
  '  id: string',
  '  title: string',
  '  label: string',
  '  icon: string',
  '}',
  '',
  'export interface LucideIconMeta {',
  '  name: string',
  '  categories: string[]',
  '  tags: string[]',
  '}',
  '',
  'export const lucideCategories: LucideCategoryMeta[] = [',
  ...categories.map(
    (category) =>
      `  { id: ${JSON.stringify(category.id)}, title: ${JSON.stringify(category.title)}, label: ${JSON.stringify(category.label)}, icon: ${JSON.stringify(category.icon)} },`,
  ),
  ']',
  '',
  'export const lucideIcons: LucideIconMeta[] = [',
  ...icons.map(
    (icon) =>
      `  { name: ${JSON.stringify(icon.name)}, categories: [${icon.categories.map(JSON.stringify).join(', ')}], tags: [${icon.tags.map(JSON.stringify).join(', ')}] },`,
  ),
  ']',
  '',
]

fs.mkdirSync(path.dirname(outputFile), { recursive: true })
fs.writeFileSync(outputFile, lines.join('\n'))

console.log(
  `[docs] wrote ${icons.length} icons and ${categories.length} categories to ${path.relative(pkgRoot, outputFile)}`,
)
