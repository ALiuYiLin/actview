import {
  computed,
  defineComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  watch
} from 'actview'
import type { Component } from '@actview/jsx'

export interface DemoProps {
  /** 示例文件相对 `examplesDir` 的路径，例如 `demo/counter`。 */
  path: string
  /** 插件写入的编码后源码（用于复制按钮）。 */
  rawSource?: string
  /** 供手写 JSX 使用的 camelCase 别名。 */
  'raw-source'?: string
  /** 插件或手写 JSX 写入的编码后描述（已渲染为 HTML）。 */
  description?: string
  /** 覆盖默认注册表。 */
  components?: Record<string, Component>
  /** `:::demo` 容器中的源码代码块。 */
  children?: any
}

/** `import.meta.glob` 得到的模块，或直接是组件本身。 */
export type DemoModule = { default?: Component } | Component

export interface DemoRegistryOptions {
  /** 示例目录名，需与 `examplesDir` 的最后一段一致；默认 `examples`。 */
  dir?: string
}

function safeDecode(value: string | undefined): string {
  if (!value) return ''

  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function getProp<T>(
  props: Record<string, any>,
  camel: string,
  kebab = camel
): T | undefined {
  if (props[camel] !== undefined) return props[camel] as T
  if (props[kebab] !== undefined) return props[kebab] as T
  return undefined
}

function normalizeKey(file: string, dir: string): string {
  const marker = `/${dir}/`
  const at = file.lastIndexOf(marker)
  const key =
    at >= 0
      ? file.slice(at + marker.length)
      : file.replace(/^(?:\.\.\/)+/, '').replace(/^\.\//, '')

  return key.replace(/\.(?:tsx|jsx|ts|js)$/, '')
}

function buildRegistry(
  modules: Record<string, DemoModule>,
  options: DemoRegistryOptions
): Record<string, Component> {
  const dir = options.dir ?? 'examples'
  const components: Record<string, Component> = {}

  for (const [file, mod] of Object.entries(modules)) {
    const component =
      typeof mod === 'function' ? (mod as Component) : mod.default

    if (component) components[normalizeKey(file, dir)] = component
  }

  return components
}

/** 静态渲染时用于展示描述的纯文本回退。 */
function htmlToText(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

const defaultRegistry = ref<Record<string, Component>>({})

/**
 * 注册全站示例组件表，通常在主题入口调用一次：
 *
 * ```ts
 * import { configureDemo } from '@actview/vitepress-plugin-demo/runtime'
 *
 * configureDemo(
 *   import.meta.glob('../../examples/**\/*.tsx', { eager: true })
 * )
 * ```
 */
export function configureDemo(
  modules: Record<string, DemoModule>,
  options: DemoRegistryOptions = {}
): void {
  defaultRegistry.value = buildRegistry(modules, options)
}

/** 读取当前注册表（调试或自定义组件时使用）。 */
export function getDemoRegistry(): Record<string, Component> {
  return defaultRegistry.value
}

/**
 * 创建带独立注册表的 `Demo` 组件，用于多示例目录或隔离场景。
 * 包内无法 glob 宿主目录，模块表仍由站点提供。
 */
export function createDemo(
  modules: Record<string, DemoModule>,
  options: DemoRegistryOptions = {}
) {
  const components = buildRegistry(modules, options)

  return defineComponent(function DemoFromRegistry(
    props: Omit<DemoProps, 'components'>
  ) {
    return () => (
      <Demo {...(props as any)} components={components} />
    )
  })
}

function CopyIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      {...({ 'stroke-width': '1.8' } as any)}
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      {...({ 'stroke-width': '1.8' } as any)}
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

function CodeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      {...({ 'stroke-width': '1.8' } as any)}
    >
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4" />
    </svg>
  )
}

function ChevronUpIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      {...({ 'stroke-width': '1.8' } as any)}
    >
      <path d="m6 15 6-6 6 6" />
    </svg>
  )
}

/**
 * `:::demo` 对应的 ActView 组件：渲染示例、描述、工具栏与可折叠源码。
 * 组件由 `env.imports` 自动导入，页面里不需要手写 `<script>`。
 */
export const Demo = defineComponent(function Demo(props: DemoProps) {
  const sourceVisible = ref(false)
  const copied = ref(false)
  const descriptionEl = ref<HTMLDivElement | null>(null)

  const registry = computed<Record<string, Component>>(
    () => props.components ?? defaultRegistry.value
  )
  const example = computed(() => registry.value[props.path])
  const rawSource = computed(() =>
    safeDecode(getProp<string>(props, 'rawSource', 'raw-source'))
  )
  const descriptionHtml = computed(() =>
    safeDecode(getProp<string>(props, 'description'))
  )
  const descriptionText = computed(() => htmlToText(descriptionHtml.value))

  const applyDescription = () => {
    const el = descriptionEl.value
    if (el) el.innerHTML = descriptionHtml.value
  }

  let copiedTimer: ReturnType<typeof setTimeout> | undefined

  const copyCode = async () => {
    const source = rawSource.value
    if (!source) return

    try {
      await navigator.clipboard.writeText(source)
      copied.value = true
      if (copiedTimer !== undefined) clearTimeout(copiedTimer)
      copiedTimer = setTimeout(() => {
        copied.value = false
        copiedTimer = undefined
      }, 1500)
    } catch {
      /* 剪贴板不可用时静默失败 */
    }
  }

  onMounted(applyDescription)
  watch(descriptionHtml, applyDescription)
  onBeforeUnmount(() => {
    if (copiedTimer !== undefined) clearTimeout(copiedTimer)
  })

  return () => {
    const Example = example.value

    return (
      <>
        {descriptionHtml.value ? (
          <div class="demo-block__desc" ref={descriptionEl}>
            {descriptionText.value}
          </div>
        ) : null}

        <div class="demo-block">
          <div class="demo-block__showcase">
            {Example ? <Example /> : <p>未找到示例组件：{props.path}</p>}
          </div>

          <div class="demo-block__toolbar">
            <button
              type="button"
              class="demo-block__action"
              title={copied.value ? '已复制' : '复制代码'}
              aria-label={copied.value ? '已复制' : '复制代码'}
              onClick={copyCode}
            >
              {copied.value ? <CheckIcon /> : <CopyIcon />}
            </button>
            <button
              type="button"
              class="demo-block__action"
              title={sourceVisible.value ? '隐藏源码' : '查看源码'}
              aria-label={sourceVisible.value ? '隐藏源码' : '查看源码'}
              aria-expanded={sourceVisible.value ? 'true' : 'false'}
              onClick={() => {
                sourceVisible.value = !sourceVisible.value
              }}
            >
              <CodeIcon />
            </button>
          </div>

          <div class="demo-block__source" hidden={!sourceVisible.value}>
            {props.children}
          </div>
          <button
            type="button"
            class="demo-block__collapse"
            hidden={!sourceVisible.value}
            onClick={() => {
              sourceVisible.value = false
            }}
          >
            <ChevronUpIcon />
            收起代码
          </button>
        </div>
      </>
    )
  }
})
