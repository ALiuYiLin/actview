import { computed, onBeforeUnmount, ref } from 'actview'
import { Check, Search, X } from '@actview/lucide'
import * as icons from '@actview/lucide/icons'
import { lucideCategories, lucideIcons } from '../../data/icon-metadata'
import './IconBrowser.scoped.css'

const PAGE_SIZE = 96

const categoryById = new Map(
  lucideCategories.map((category) => [category.id, category]),
)
const iconModules = icons as unknown as Record<string, any>

function buildSearchText(icon: {
  name: string
  categories: string[]
  tags: string[]
}): string {
  const kebab = icon.name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
  const spaced = icon.name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase()
  const categoryText = icon.categories.flatMap((id) => {
    const category = categoryById.get(id)
    return category ? [category.id, category.title, category.label] : [id]
  })
  const tagText = icon.tags.flatMap((tag) => [
    tag,
    tag.replace(/[-_]+/g, ' '),
  ])

  return [icon.name, kebab, spaced, ...categoryText, ...tagText]
    .join(' ')
    .toLowerCase()
}

const iconEntries = lucideIcons.flatMap((meta) => {
  const Icon = iconModules[meta.name]
  if (!Icon) return []
  return [{ ...meta, Icon, searchText: buildSearchText(meta) }]
})

const categoryCounts = new Map<string, number>()
for (const icon of iconEntries) {
  for (const id of icon.categories) {
    categoryCounts.set(id, (categoryCounts.get(id) ?? 0) + 1)
  }
}

function relevance(name: string, compactQuery: string): number {
  const compactName = name.toLowerCase()
  if (compactName === compactQuery) return 0
  if (compactName.startsWith(compactQuery)) return 1
  if (compactName.includes(compactQuery)) return 2
  return 3
}

export default function IconBrowser() {
  const query = ref('')
  const category = ref('all')
  const visibleCount = ref(PAGE_SIZE)
  const copiedName = ref('')
  const copyFailed = ref(false)
  let copyTimer: ReturnType<typeof setTimeout> | undefined

  const filteredIcons = computed(() => {
    const rawQuery = query.value.trim().toLowerCase()
    const terms = rawQuery
      .replace(/[-_]+/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
    const activeCategory = category.value

    let result = iconEntries

    if (activeCategory !== 'all') {
      result = result.filter((icon) =>
        icon.categories.includes(activeCategory),
      )
    }

    if (terms.length > 0) {
      result = result.filter((icon) =>
        terms.every((term) => icon.searchText.includes(term)),
      )
    }

    if (rawQuery) {
      const compactQuery = rawQuery.replace(/[\s_-]+/g, '')
      result = [...result].sort(
        (a, b) =>
          relevance(a.name, compactQuery) - relevance(b.name, compactQuery) ||
          a.name.localeCompare(b.name),
      )
    }

    return result
  })

  const visibleIcons = computed(() =>
    filteredIcons.value.slice(0, visibleCount.value),
  )

  const activeCategoryLabel = computed(() => {
    if (category.value === 'all') return '全部'
    return categoryById.get(category.value)?.label ?? category.value
  })

  function updateSearch(event: Event) {
    query.value = (event.target as HTMLInputElement).value
    visibleCount.value = PAGE_SIZE
  }

  function clearSearch() {
    query.value = ''
    visibleCount.value = PAGE_SIZE
  }

  function selectCategory(id: string) {
    category.value = id
    visibleCount.value = PAGE_SIZE
  }

  function resetFilters() {
    query.value = ''
    category.value = 'all'
    visibleCount.value = PAGE_SIZE
  }

  async function copyImport(name: string) {
    const statement = `import { ${name} } from '@actview/lucide'`
    copyFailed.value = false

    try {
      await navigator.clipboard.writeText(statement)
      copiedName.value = name
    } catch {
      copiedName.value = ''
      copyFailed.value = true
    }

    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copiedName.value = ''
      copyFailed.value = false
    }, 1800)
  }

  onBeforeUnmount(() => {
    if (copyTimer) clearTimeout(copyTimer)
  })

  return (
    <div class="lucide-browser">
      <div class="lucide-browser__search">
        <span class="lucide-browser__search-icon">
          <Search size={18} aria-hidden="true" />
        </span>
        <input
          class="lucide-browser__input"
          type="search"
          value={query.value}
          placeholder="搜索图标名称或标签，例如 Camera、square"
          aria-label="搜索图标"
          autoComplete="off"
          spellCheck={false}
          onInput={updateSearch}
        />
        {query.value ? (
          <button
            type="button"
            class="lucide-browser__clear"
            aria-label="清空搜索"
            onClick={clearSearch}
          >
            <X size={16} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div
        class="lucide-browser__categories"
        role="group"
        aria-label="按分类筛选图标"
      >
        <button
          type="button"
          class={[
            'lucide-browser__chip',
            category.value === 'all' ? 'is-active' : '',
          ].join(' ')}
          aria-pressed={category.value === 'all' ? 'true' : 'false'}
          onClick={() => selectCategory('all')}
        >
          全部
          <span class="lucide-browser__chip-count">{iconEntries.length}</span>
        </button>
        {lucideCategories.map((item) => (
          <button
            key={item.id}
            type="button"
            class={[
              'lucide-browser__chip',
              category.value === item.id ? 'is-active' : '',
            ].join(' ')}
            title={item.title}
            aria-pressed={category.value === item.id ? 'true' : 'false'}
            onClick={() => selectCategory(item.id)}
          >
            {item.label}
            <span class="lucide-browser__chip-count">
              {categoryCounts.get(item.id) ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div class="lucide-browser__meta">
        <span>
          已显示 {visibleIcons.value.length} / {filteredIcons.value.length} 个图标
          {category.value === 'all' ? '' : ` · ${activeCategoryLabel.value}`}
        </span>
        {query.value || category.value !== 'all' ? (
          <button
            type="button"
            class="lucide-browser__reset"
            onClick={resetFilters}
          >
            重置筛选
          </button>
        ) : null}
      </div>

      {visibleIcons.value.length > 0 ? (
        <ul class="lucide-browser__grid">
          {visibleIcons.value.map(({ name, Icon }) => (
            <li key={name}>
              <button
                type="button"
                class={[
                  'lucide-browser__card',
                  copiedName.value === name ? 'is-copied' : '',
                ].join(' ')}
                title={`复制 import { ${name} } from '@actview/lucide'`}
                onClick={() => copyImport(name)}
              >
                <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                <span class="lucide-browser__name">{name}</span>
                {copiedName.value === name ? (
                  <span class="lucide-browser__check">
                    <Check size={12} aria-hidden="true" />
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div class="lucide-browser__empty">
          <p>没有找到匹配的图标。</p>
          <p>试试更短的关键词，或重置筛选后浏览全部分类。</p>
          <button
            type="button"
            class="lucide-browser__reset"
            onClick={resetFilters}
          >
            重置筛选
          </button>
        </div>
      )}

      {visibleIcons.value.length < filteredIcons.value.length ? (
        <div class="lucide-browser__more">
          <button
            type="button"
            class="lucide-browser__more-button"
            onClick={() => {
              visibleCount.value += PAGE_SIZE
            }}
          >
            加载更多
            <span>
              （还剩 {filteredIcons.value.length - visibleIcons.value.length} 个）
            </span>
          </button>
        </div>
      ) : null}

      <p class="lucide-browser__status" role="status" aria-live="polite">
        {copiedName.value
          ? `已复制 import { ${copiedName.value} } from '@actview/lucide'`
          : copyFailed.value
            ? '复制失败，请手动输入导入语句。'
            : '点击任意图标，即可复制从 @actview/lucide 命名导入的语句。'}
      </p>
    </div>
  )
}
