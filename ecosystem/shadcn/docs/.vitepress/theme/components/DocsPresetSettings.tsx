import { computed, onBeforeUnmount, onMounted, ref } from 'actview'
import { inBrowser, useData } from 'vitepress-actview'
import {
  Check,
  Copy,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  X,
} from '@actview/lucide'
import {
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from '@actview/reka-ui/popover'
import type { PresetCatalog, PresetConfig } from '../../preset-types.ts'
import './DocsPresetSettings.scoped.css'

type AxisKey = keyof PresetConfig
type AxisKind = 'plain' | 'color' | 'font' | 'radius'

interface AxisDefinition {
  key: AxisKey
  label: string
  kind: AxisKind
  options: string[]
}

const STORAGE_KEY = 'shadcn-actview-docs-preset'
const DEFAULT_PRESET = 'luma'

const BASE_SWATCH: Record<string, string> = {
  neutral: '#a1a1a1',
  zinc: '#a1a1aa',
  slate: '#94a3b8',
  stone: '#a8a29e',
  mauve: '#a89ea9',
  olive: '#abab9c',
  mist: '#9ca8ab',
  taupe: '#a8a29e',
}

const THEME_SWATCH: Record<string, string> = {
  neutral: '#18181b',
  stone: '#1c1917',
  zinc: '#18181b',
  mauve: '#1d161e',
  olive: '#1d1d16',
  mist: '#161b1d',
  taupe: '#1d1816',
  amber: '#bb4d00',
  violet: '#6d28d9',
  emerald: '#059669',
  blue: '#2563eb',
  cyan: '#007595',
  fuchsia: '#a800b7',
  green: '#008236',
  indigo: '#432dd7',
  lime: '#9ae600',
  orange: '#ca3500',
  pink: '#c6005c',
  purple: '#8200db',
  red: '#c10007',
  rose: '#c70036',
  sky: '#0069a8',
  teal: '#00786f',
  yellow: '#fdc700',
  rust: '#9a3412',
}

const CHART_SWATCH: Record<string, string> = {
  neutral: '#d4d4d4',
  stone: '#d6d3d1',
  zinc: '#d4d4d8',
  mauve: '#d7d0d7',
  olive: '#d8d8d0',
  mist: '#d0d6d8',
  taupe: '#d8d2d0',
  emerald: '#059669',
  violet: '#6d28d9',
  blue: '#2563eb',
  amber: '#d97706',
  cyan: '#53eafd',
  fuchsia: '#f4a8ff',
  green: '#7bf1a8',
  indigo: '#a3b3ff',
  lime: '#bbf451',
  orange: '#ffb86a',
  pink: '#fda5d5',
  purple: '#dab2ff',
  red: '#ffa2a2',
  rose: '#ffa1ad',
  sky: '#74d4ff',
  teal: '#46ecd5',
  yellow: '#ffdf20',
}

const FONT_STACKS: Record<string, string> = {
  inter: '"Inter", ui-sans-serif, system-ui, sans-serif',
  roboto: '"Roboto", ui-sans-serif, system-ui, sans-serif',
  geist: '"Geist", "Inter", ui-sans-serif, sans-serif',
  'geist-sans':
    '"Geist Variable", "Geist", ui-sans-serif, system-ui, sans-serif',
  'geist-mono': '"Geist Mono Variable", "Geist Mono", ui-monospace, monospace',
  'noto-sans':
    '"Noto Sans Variable", "Noto Sans", ui-sans-serif, system-ui, sans-serif',
  'nunito-sans':
    '"Nunito Sans Variable", "Nunito Sans", ui-sans-serif, system-ui, sans-serif',
  figtree:
    '"Figtree Variable", "Figtree", ui-sans-serif, system-ui, sans-serif',
  raleway: '"Raleway", ui-sans-serif, system-ui, sans-serif',
  'dm-sans':
    '"DM Sans Variable", "DM Sans", ui-sans-serif, system-ui, sans-serif',
  'public-sans':
    '"Public Sans Variable", "Public Sans", ui-sans-serif, system-ui, sans-serif',
  outfit: '"Outfit Variable", "Outfit", ui-sans-serif, system-ui, sans-serif',
  'jetbrains-mono':
    '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
  'playfair-display':
    '"Playfair Display Variable", "Playfair Display", Georgia, serif',
  oxanium:
    '"Oxanium Variable", "Oxanium", ui-sans-serif, system-ui, sans-serif',
  manrope:
    '"Manrope Variable", "Manrope", ui-sans-serif, system-ui, sans-serif',
  'space-grotesk':
    '"Space Grotesk Variable", "Space Grotesk", ui-sans-serif, system-ui, sans-serif',
  montserrat:
    '"Montserrat Variable", "Montserrat", ui-sans-serif, system-ui, sans-serif',
  'ibm-plex-sans':
    '"IBM Plex Sans Variable", "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif',
  'source-sans-3':
    '"Source Sans 3 Variable", "Source Sans 3", ui-sans-serif, system-ui, sans-serif',
  'instrument-sans':
    '"Instrument Sans Variable", "Instrument Sans", ui-sans-serif, system-ui, sans-serif',
  'noto-serif': '"Noto Serif Variable", "Noto Serif", Georgia, serif',
  'roboto-slab': '"Roboto Slab Variable", "Roboto Slab", Georgia, serif',
  merriweather: '"Merriweather Variable", "Merriweather", Georgia, serif',
  lora: '"Lora Variable", "Lora", Georgia, serif',
  serif: '"Iowan Old Style", "Palatino Linotype", Georgia, serif',
  same: 'inherit',
}

const DISPLAY_NAMES: Record<string, string> = {
  'geist-sans': 'Geist Sans',
  'geist-mono': 'Geist Mono',
  'noto-sans': 'Noto Sans',
  'nunito-sans': 'Nunito Sans',
  figtree: 'Figtree',
  raleway: 'Raleway',
  'dm-sans': 'DM Sans',
  'public-sans': 'Public Sans',
  outfit: 'Outfit',
  'jetbrains-mono': 'JetBrains Mono',
  'playfair-display': 'Playfair Display',
  oxanium: 'Oxanium',
  manrope: 'Manrope',
  'space-grotesk': 'Space Grotesk',
  montserrat: 'Montserrat',
  'ibm-plex-sans': 'IBM Plex Sans',
  'source-sans-3': 'Source Sans 3',
  'instrument-sans': 'Instrument Sans',
  'noto-serif': 'Noto Serif',
  'roboto-slab': 'Roboto Slab',
  merriweather: 'Merriweather',
  lora: 'Lora',
  geist: 'Geist',
  serif: 'Serif',
  same: 'Same as font',
  none: 'None',
  sm: 'Small',
  md: 'Medium',
  lg: 'Large',
  xl: 'Extra Large',
}

const RADIUS_PREVIEW: Record<string, string> = {
  none: '0px',
  sm: '2px',
  md: '6px',
  lg: '10px',
  xl: '16px',
}

function displayValue(value: string): string {
  return DISPLAY_NAMES[value] ?? value.charAt(0).toUpperCase() + value.slice(1)
}

function buildThemeCss(catalog: PresetCatalog, config: PresetConfig): string {
  const style = catalog.styles[config.style]
  const { tokens } = catalog
  const components = style
    ? Object.keys(style.components)
        .sort()
        .map((name) => style.components[name])
    : []

  return [
    tokens.shared,
    tokens.baseColors[config.baseColor],
    tokens.accents[config.theme],
    tokens.charts[config.chartColor],
    tokens.fonts[config.font],
    tokens.headings[config.heading],
    tokens.radii[config.radius],
    ...components,
  ]
    .filter(Boolean)
    .join('\n')
}

function isValidConfig(
  value: unknown,
  catalog: PresetCatalog,
): value is PresetConfig {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<PresetConfig>
  return (
    typeof candidate.style === 'string' &&
    Object.hasOwn(catalog.styles, candidate.style) &&
    typeof candidate.baseColor === 'string' &&
    Object.hasOwn(catalog.tokens.baseColors, candidate.baseColor) &&
    typeof candidate.theme === 'string' &&
    Object.hasOwn(catalog.tokens.accents, candidate.theme) &&
    typeof candidate.chartColor === 'string' &&
    Object.hasOwn(catalog.tokens.charts, candidate.chartColor) &&
    typeof candidate.font === 'string' &&
    Object.hasOwn(catalog.tokens.fonts, candidate.font) &&
    typeof candidate.heading === 'string' &&
    Object.hasOwn(catalog.tokens.headings, candidate.heading) &&
    typeof candidate.radius === 'string' &&
    Object.hasOwn(catalog.tokens.radii, candidate.radius)
  )
}

export function DocsPresetSettings() {
  const { theme } = useData()
  const catalog = computed<PresetCatalog>(() => theme.value.shadcnPreset)
  const config = ref<PresetConfig>({
    ...catalog.value.presets[DEFAULT_PRESET],
  })
  const open = ref(false)
  const openAxis = ref<AxisKey | null>(null)
  const copied = ref(false)
  let copyTimer: ReturnType<typeof setTimeout> | undefined

  const axes = computed<AxisDefinition[]>(() => [
    {
      key: 'style',
      label: 'Style',
      kind: 'plain',
      options: Object.keys(catalog.value.styles),
    },
    {
      key: 'baseColor',
      label: 'Base Color',
      kind: 'color',
      options: Object.keys(catalog.value.tokens.baseColors),
    },
    {
      key: 'theme',
      label: 'Theme',
      kind: 'color',
      options: Object.keys(catalog.value.tokens.accents),
    },
    {
      key: 'chartColor',
      label: 'Chart Color',
      kind: 'color',
      options: Object.keys(catalog.value.tokens.charts),
    },
    {
      key: 'heading',
      label: 'Heading',
      kind: 'font',
      options: Object.keys(catalog.value.tokens.headings),
    },
    {
      key: 'font',
      label: 'Font',
      kind: 'font',
      options: Object.keys(catalog.value.tokens.fonts),
    },
    {
      key: 'radius',
      label: 'Radius',
      kind: 'radius',
      options: Object.keys(catalog.value.tokens.radii),
    },
  ])

  const presetCommand = computed(() =>
    [
      'npx @actview/shadcn-cli init',
      `--style ${config.value.style}`,
      `--base-color ${config.value.baseColor}`,
      `--theme ${config.value.theme}`,
      `--chart-color ${config.value.chartColor}`,
      `--font ${config.value.font}`,
      `--heading ${config.value.heading}`,
      `--radius ${config.value.radius}`,
      '--overwrite-theme',
    ].join(' '),
  )

  function applyTheme(next: PresetConfig): void {
    if (!inBrowser) return
    let styleElement = document.getElementById(
      'sd-docs-preset-style',
    ) as HTMLStyleElement | null
    if (!styleElement) {
      styleElement = document.createElement('style')
      styleElement.id = 'sd-docs-preset-style'
      document.head.appendChild(styleElement)
    }
    styleElement.textContent = buildThemeCss(catalog.value, next)
  }

  function persist(next: PresetConfig): void {
    if (!inBrowser) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // The preview still works when browser storage is unavailable.
    }
  }

  function readStored(): PresetConfig | null {
    if (!inBrowser) return null
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw) as unknown
      return isValidConfig(parsed, catalog.value) ? parsed : null
    } catch {
      return null
    }
  }

  function commit(next: PresetConfig): void {
    config.value = next
    applyTheme(next)
    persist(next)
  }

  function selectOption(key: AxisKey, value: string): void {
    commit({ ...config.value, [key]: value })
  }

  function toggleAxis(key: AxisKey): void {
    openAxis.value = openAxis.value === key ? null : key
  }

  function reset(): void {
    commit({ ...catalog.value.presets[DEFAULT_PRESET] })
  }

  function randomValue(values: string[]): string {
    return values[Math.floor(Math.random() * values.length)]!
  }

  function shuffle(): void {
    const current = catalog.value
    commit({
      style: randomValue(Object.keys(current.styles)),
      baseColor: randomValue(Object.keys(current.tokens.baseColors)),
      theme: randomValue(Object.keys(current.tokens.accents)),
      chartColor: randomValue(Object.keys(current.tokens.charts)),
      font: randomValue(Object.keys(current.tokens.fonts)),
      heading: randomValue(Object.keys(current.tokens.headings)),
      radius: randomValue(Object.keys(current.tokens.radii)),
    })
  }

  async function copyPreset(): Promise<void> {
    if (!inBrowser || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(presetCommand.value)
      copied.value = true
      if (copyTimer) clearTimeout(copyTimer)
      copyTimer = setTimeout(() => {
        copied.value = false
      }, 1600)
    } catch {
      // Clipboard permissions may be denied; the command remains selectable.
    }
  }

  function markColor(field: AxisKey, value: string): string | null {
    if (field === 'baseColor') return BASE_SWATCH[value] ?? null
    if (field === 'theme') return THEME_SWATCH[value] ?? null
    if (field === 'chartColor') return CHART_SWATCH[value] ?? null
    return null
  }

  function renderMark(field: AxisKey, value: string) {
    const color = markColor(field, value)
    if (color) {
      return (
        <span
          class="sd-docs-preset-swatch"
          style={{ background: color }}
          aria-hidden="true"
        />
      )
    }
    if (field === 'font' || field === 'heading') {
      return (
        <span
          class="sd-docs-preset-aa"
          style={{ fontFamily: FONT_STACKS[value] ?? 'inherit' }}
          aria-hidden="true"
        >
          Aa
        </span>
      )
    }
    if (field === 'radius') {
      return (
        <span
          class="sd-docs-preset-radius"
          style={{ borderRadius: RADIUS_PREVIEW[value] ?? '4px' }}
          aria-hidden="true"
        />
      )
    }
    return null
  }

  onMounted(() => {
    const stored = readStored()
    if (stored) {
      config.value = stored
    }
    applyTheme(config.value)
  })

  onBeforeUnmount(() => {
    if (copyTimer) clearTimeout(copyTimer)
  })

  return (
    <PopoverRoot
      open={open.value}
      onOpenChange={(next: boolean) => {
        open.value = next
        if (!next) openAxis.value = null
      }}
    >
      <PopoverTrigger
        class="sd-docs-preset-trigger"
        aria-label="设置站点预设"
        title="站点预设设置"
      >
        <SlidersHorizontal size={17} />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          class="sd-docs-preset-panel"
          side="bottom"
          align="end"
          sideOffset={8}
        >
          <div class="sd-docs-preset-header">
            <div>
              <p class="sd-docs-preset-eyebrow">Preview configuration</p>
              <h2 class="sd-docs-preset-title">站点预设</h2>
            </div>
            <button
              type="button"
              class="sd-docs-preset-close"
              aria-label="关闭设置"
              onClick={() => {
                open.value = false
                openAxis.value = null
              }}
            >
              <X size={16} />
            </button>
          </div>

          <div class="sd-docs-preset-body">
            {axes.value.map((axis) => (
              <div class="sd-docs-preset-section" key={axis.key}>
                <button
                  type="button"
                  class="sd-docs-preset-row"
                  aria-expanded={openAxis.value === axis.key}
                  onClick={() => toggleAxis(axis.key)}
                >
                  <span class="sd-docs-preset-meta">
                    <span class="sd-docs-preset-label">{axis.label}</span>
                    <span class="sd-docs-preset-value">
                      {displayValue(config.value[axis.key])}
                    </span>
                  </span>
                  {renderMark(axis.key, config.value[axis.key])}
                </button>
                {openAxis.value === axis.key ? (
                  <div class="sd-docs-preset-options">
                    {axis.options.map((option) => (
                      <button
                        type="button"
                        key={option}
                        class={[
                          'sd-docs-preset-option',
                          config.value[axis.key] === option ? 'is-active' : '',
                        ]}
                        onClick={() => selectOption(axis.key, option)}
                      >
                        {renderMark(axis.key, option)}
                        <span>{displayValue(option)}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <div class="sd-docs-preset-footer">
            <code class="sd-docs-preset-command">{presetCommand.value}</code>
            <button
              type="button"
              class="sd-docs-preset-copy"
              onClick={copyPreset}
            >
              {copied.value ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied.value ? '已复制命令' : '复制初始化命令'}</span>
            </button>
            <div class="sd-docs-preset-actions">
              <button
                type="button"
                class="sd-docs-preset-secondary"
                onClick={reset}
              >
                <RotateCcw size={14} />
                <span>恢复 Luma</span>
              </button>
              <button
                type="button"
                class="sd-docs-preset-secondary"
                onClick={shuffle}
              >
                <Shuffle size={14} />
                <span>随机组合</span>
              </button>
            </div>
          </div>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  )
}
