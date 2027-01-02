import '../styles/components/VPLocalSearchBox.scoped.css'
// 本地搜索框（ActView 版）
//
// 相对 Vue 原版的取舍：
// - 保留 minisearch 索引加载、防抖搜索、键盘导航、结果高亮、
//   遮罩点击/返回按钮关闭、翻译、查询持久化与键盘提示
// - 去掉 web worker 构建、focus-trap、详细视图（fetchExcerpt 依赖 Vue
//   应用挂载）与 mark.js 高亮（改用手写高亮拆分）
// - close 通过 props.onClose 回调（ActView 无组件事件 emit）

import { nextTick, onMounted, onUnmounted, ref, watch } from 'actview'
import { Teleport } from 'actview'
import { inBrowser, useRouter } from 'vitepress-actview'
import type { SearchResult } from 'minisearch'
import type { LocalSearchTranslations } from '../../../../types/local-search'
import { escapeRegExp } from '../../shared'
import { useData } from '../composables/data'
import { createSearchTranslate } from '../support/translation'
interface Result {
  title: string
  titles: string[]
  text?: string
}
export interface VPLocalSearchBoxProps {
  onClose?: () => void
}
const resultsLimit = 16
const filterStorageKey = 'vitepress:local-search-filter'
const defaultTranslations: LocalSearchTranslations = {
  button: {
    buttonText: 'Search',
  },
  modal: {
    displayDetails: 'Display detailed list',
    resetButtonTitle: 'Reset search',
    backButtonTitle: 'Close search',
    noResultsText: 'No results for',
    footer: {
      selectText: 'to select',
      selectKeyAriaLabel: 'enter',
      navigateText: 'to navigate',
      navigateUpKeyAriaLabel: 'up arrow',
      navigateDownKeyAriaLabel: 'down arrow',
      closeText: 'to close',
      closeKeyAriaLabel: 'escape',
    },
  },
}
export function VPLocalSearchBox(props: VPLocalSearchBoxProps) {
  const { localeIndex, theme } = useData()
  const router = useRouter()
  const translate = createSearchTranslate(defaultTranslations)
  const disableQueryPersistence =
    theme.value.search?.provider === 'local' &&
    theme.value.search.options?.disableQueryPersistence === true
  const readStoredQuery = () => {
    if (!inBrowser || disableQueryPersistence) return ''
    try {
      return sessionStorage.getItem(filterStorageKey) ?? ''
    } catch {
      return ''
    }
  }
  const searchInput = ref<HTMLInputElement | undefined>(undefined)
  const filterText = ref(readStoredQuery())
  const results = ref<(SearchResult & Result)[]>([])
  const enableNoResults = ref(false)
  const selectedIndex = ref(-1)
  const loading = ref(true)
  const disableMouseOver = ref(true)
  const close = () => props.onClose?.()
  let previousBodyOverflow: string | undefined

  // ---- 索引加载（原版 computedAsync + MiniSearch.loadJSON）----
  const indexRef = ref<any>(undefined)
  const loadIndex = async () => {
    try {
      const data = (await await import('@localSearchIndex')) as any
      const loader = data.default?.[localeIndex.value]
      const json = loader ? (await loader())?.default : undefined
      if (!json) {
        indexRef.value = undefined
        return
      }
      const MiniSearch = (await import('minisearch')).default
      indexRef.value = MiniSearch.loadJSON<Result>(json, {
        fields: ['title', 'titles', 'text'],
        storeFields: ['title', 'titles'],
        searchOptions: {
          fuzzy: 0.2,
          prefix: true,
          boost: {
            title: 4,
            text: 2,
            titles: 1,
          },
        },
      })
    } catch (e) {
      console.error('[vitepress] local search index load failed', e)
    } finally {
      loading.value = false
    }
  }

  // ---- 搜索（原版 watchDebounced 核心，去详细视图）----
  let debounceTimer: ReturnType<typeof setTimeout> | undefined
  watch(filterText, (value) => {
    if (!inBrowser || disableQueryPersistence) return
    try {
      sessionStorage.setItem(filterStorageKey, value)
    } catch {
      /* sessionStorage 不可用时只保留内存状态 */
    }
  })
  watch([filterText, indexRef], () => {
    enableNoResults.value = false
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      const index = indexRef.value
      if (!index) {
        results.value = []
        return
      }
      results.value = index
        .search(filterText.value)
        .slice(0, resultsLimit) as (SearchResult & Result)[]
      enableNoResults.value = true
    }, 200)
  })

  // ---- 键盘导航 ----
  const scrollToSelectedResult = () => {
    void nextTick(() => {
      document.querySelector('.result.selected')?.scrollIntoView({
        block: 'nearest',
      })
    })
  }
  const selectPreviousResult = (event: KeyboardEvent) => {
    event.preventDefault()
    if (!results.value.length) return
    selectedIndex.value =
      selectedIndex.value <= 0
        ? results.value.length - 1
        : selectedIndex.value - 1
    disableMouseOver.value = true
    scrollToSelectedResult()
  }
  const selectNextResult = (event: KeyboardEvent) => {
    event.preventDefault()
    if (!results.value.length) return
    selectedIndex.value =
      selectedIndex.value >= results.value.length - 1
        ? 0
        : selectedIndex.value + 1
    disableMouseOver.value = true
    scrollToSelectedResult()
  }
  const goToSelectedResult = (event: KeyboardEvent) => {
    event.preventDefault()
    const selected = results.value[selectedIndex.value]
    if (selected) {
      router.go(selected.id)
      close()
    }
  }
  watch(results, (r) => {
    selectedIndex.value = r.length ? 0 : -1
    scrollToSelectedResult()
  })
  const isMacCtrlShortcut = (event: KeyboardEvent) => {
    return (
      event.ctrlKey &&
      !event.altKey &&
      !event.metaKey &&
      !event.shiftKey &&
      document.documentElement.classList.contains('mac')
    )
  }
  const onKeydown = (event: KeyboardEvent) => {
    // '/' 快捷键聚焦搜索（手写，替代 @vueuse/core onKeyStroke）
    if (event.key === '/' && !isEditingContent(event)) {
      event.preventDefault()
      searchInput.value?.focus()
      return
    }
    switch (event.key) {
      case 'ArrowDown':
        selectNextResult(event)
        break
      case 'ArrowUp':
        selectPreviousResult(event)
        break
      case 'Enter':
        if (event.isComposing) return
        if (
          event.target instanceof HTMLButtonElement &&
          event.target.type !== 'submit'
        )
          return
        if (
          event.target instanceof HTMLInputElement &&
          !results.value[selectedIndex.value]
        ) {
          event.preventDefault()
          return
        }
        goToSelectedResult(event)
        break
      case 'Escape':
        event.preventDefault()
        close()
        break
      case 'n':
      case 'N':
        if (isMacCtrlShortcut(event)) selectNextResult(event)
        break
      case 'p':
      case 'P':
        if (isMacCtrlShortcut(event)) selectPreviousResult(event)
        break
    }
  }
  const focusSearchInput = (select = true) => {
    searchInput.value?.focus()
    if (select) searchInput.value?.select()
  }
  const onSearchBarClick = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') focusSearchInput()
  }
  const onMouseMove = (event: MouseEvent) => {
    if (!disableMouseOver.value) return
    const el = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
      '.result',
    )
    const index = Number.parseInt(el?.dataset.index ?? '')
    if (Number.isFinite(index) && index >= 0 && index !== selectedIndex.value) {
      selectedIndex.value = index
    }
    disableMouseOver.value = false
  }
  onMounted(() => {
    loadIndex()
    focusSearchInput()
    // 键盘导航挂 window（对齐 Vue 版）：ctrl+n/p 在任何焦点下均可触发
    window.addEventListener('keydown', onKeydown)
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  })
  onUnmounted(() => {
    window.removeEventListener('keydown', onKeydown)
    if (debounceTimer) clearTimeout(debounceTimer)
    if (previousBodyOverflow !== undefined) {
      document.body.style.overflow = previousBodyOverflow
    }
  })

  // ---- 高亮（原版 mark.js → 手写拆分）----
  const highlight = (text: string) => {
    const query = filterText.value.trim()
    if (!query) return [text]
    const q = escapeRegExp(query)
    if (!q) return [text]
    const re = new RegExp(`(${q})`, 'ig')
    return text
      .split(re)
      .map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part))
  }
  return (
    <Teleport to="body">
      <div
        class="VPLocalSearchBox"
        role="button"
        aria-owns={results.value.length ? 'localsearch-list' : undefined}
        aria-expanded="true"
        aria-haspopup="listbox"
        aria-labelledby="localsearch-label"
      >
        <div class="backdrop" onclick={close} />

        <div class="shell">
          <form
            class="search-bar"
            onpointerup={onSearchBarClick}
            onsubmit={(e: Event) => e.preventDefault()}
          >
            <label
              id="localsearch-label"
              for="localsearch-input"
              title={translate('button.buttonText')}
            >
              <span
                aria-hidden="true"
                class="vpi-search search-icon local-search-icon"
              />
            </label>
            <div class="search-actions before">
              <button
                class="back-button"
                type="button"
                title={translate('modal.backButtonTitle')}
                onclick={close}
              >
                <span class="vpi-arrow-left local-search-icon" />
              </button>
            </div>
            <input
              ref={searchInput}
              value={filterText.value}
              oninput={(e: Event) => {
                filterText.value = (e.target as HTMLInputElement).value
              }}
              aria-activedescendant={
                selectedIndex.value > -1
                  ? `localsearch-item-${selectedIndex.value}`
                  : undefined
              }
              aria-autocomplete="both"
              aria-controls={
                results.value.length ? 'localsearch-list' : undefined
              }
              aria-labelledby="localsearch-label"
              autocapitalize="off"
              autocomplete="off"
              autocorrect="off"
              class="search-input"
              id="localsearch-input"
              enterkeyhint="go"
              maxLength={64}
              placeholder={translate('button.buttonText')}
              spellcheck={false}
              type="search"
            />
            <div class="search-actions">
              <button
                class="clear-button"
                type="reset"
                disabled={filterText.value.length <= 0}
                title={translate('modal.resetButtonTitle')}
                onclick={() => {
                  filterText.value = ''
                  searchInput.value?.focus()
                }}
              >
                <span class="vpi-delete local-search-icon" />
              </button>
            </div>
          </form>

          <ul
            id={results.value.length ? 'localsearch-list' : undefined}
            role={results.value.length ? 'listbox' : undefined}
            aria-labelledby={
              results.value.length ? 'localsearch-label' : undefined
            }
            class="results"
            onmousemove={onMouseMove}
          >
            {results.value.map((p, index) => (
              <li
                key={p.id}
                id={`localsearch-item-${index}`}
                aria-selected={selectedIndex.value === index ? 'true' : 'false'}
                role="option"
              >
                <a
                  href={p.id}
                  class={[
                    'result',
                    selectedIndex.value === index ? 'selected' : '',
                  ].join(' ')}
                  aria-label={[...p.titles, p.title].join(' > ')}
                  data-index={index}
                  onmouseenter={() => {
                    if (!disableMouseOver.value) selectedIndex.value = index
                  }}
                  onfocusin={() => {
                    selectedIndex.value = index
                  }}
                  onclick={(e: Event) => {
                    e.preventDefault()
                    router.go(p.id)
                    close()
                  }}
                >
                  <div>
                    <div class="titles">
                      <span class="title-icon">#</span>
                      {p.titles.map((t, i) => (
                        <span key={i} class="title">
                          <span class="text" dir="auto">
                            {highlight(t)}
                          </span>
                          <span class="vpi-chevron-right local-search-icon" />
                        </span>
                      ))}
                      <span class="title main">
                        <span class="text" dir="auto">
                          {highlight(p.title)}
                        </span>
                      </span>
                    </div>
                  </div>
                </a>
              </li>
            ))}
            {loading.value ? (
              <li class="no-results">Loading index…</li>
            ) : !filterText.value.trim() ? (
              <li class="no-results">{translate('button.buttonText')}</li>
            ) : filterText.value &&
              !results.value.length &&
              enableNoResults.value ? (
              <li class="no-results">
                {translate('modal.noResultsText')} "
                <strong>{filterText.value}</strong>"
              </li>
            ) : null}
          </ul>

          <div class="search-keyboard-shortcuts">
            <span>
              <kbd
                aria-label={translate('modal.footer.navigateUpKeyAriaLabel')}
              >
                <span class="vpi-arrow-up navigate-icon" />
              </kbd>
              <kbd
                aria-label={translate('modal.footer.navigateDownKeyAriaLabel')}
              >
                <span class="vpi-arrow-down navigate-icon" />
              </kbd>
              {translate('modal.footer.navigateText')}
            </span>
            <span>
              <kbd aria-label={translate('modal.footer.selectKeyAriaLabel')}>
                <span class="vpi-corner-down-left navigate-icon" />
              </kbd>
              {translate('modal.footer.selectText')}
            </span>
            <span>
              <kbd aria-label={translate('modal.footer.closeKeyAriaLabel')}>
                esc
              </kbd>
              {translate('modal.footer.closeText')}
            </span>
          </div>
        </div>
      </div>
    </Teleport>
  )
}
function isEditingContent(event: KeyboardEvent): boolean {
  const element = event.target as HTMLElement
  const tagName = element.tagName
  return (
    element.isContentEditable ||
    tagName === 'INPUT' ||
    tagName === 'SELECT' ||
    tagName === 'TEXTAREA'
  )
}
