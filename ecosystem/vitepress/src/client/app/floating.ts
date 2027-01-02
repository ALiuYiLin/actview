import { Teleport, defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import { inBrowser } from '../shared'
import type { Component, Theme } from './theme'

/** 浮层容器：<body> 下 class 为 floating-comps 的 div */
export const FLOATING_CONTAINER_CLASS = 'floating-comps'
export const FLOATING_CONTAINER_SELECTOR = `.${FLOATING_CONTAINER_CLASS}`

/**
 * 确保 `<body>` 下存在 `.floating-comps` 容器，必须在 `app.mount` 之前
 * 同步调用：mountTeleport 在挂载瞬间用 `document.querySelector(to)` 解析
 * 目标，目标缺失会警告并跳过渲染（且不会在容器出现后自动补挂）。
 *
 * 客户端是全新渲染（非 hydrate，与 `#app` 的 `host.innerHTML = ''` 同理）：
 * 容器内若已有 SSG 静态内容则清空，避免与 Teleport 挂载的内容重复。
 */
export function ensureFloatingContainer(): HTMLElement | null {
  if (!inBrowser) return null
  const existing = document.querySelector<HTMLElement>(
    FLOATING_CONTAINER_SELECTOR,
  )
  if (existing) {
    existing.innerHTML = ''
    return existing
  }
  const el = document.createElement('div')
  el.className = FLOATING_CONTAINER_CLASS
  document.body.appendChild(el)
  return el
}

/**
 * 浮动组件宿主：把 `Theme.floatingChildrens` 通过内置 `Teleport` 挂到
 * `.floating-comps` 容器。
 *
 * SSR 下渲染 null：静态生成阶段浮动内容由 `ssr.ts` 单独序列化进
 * `teleports.body`，避免与 `#app` 内联内容重复。
 */
export function createFloatingHost(theme: Theme) {
  return defineComponent(() => () => {
    if (!inBrowser || !theme.floatingChildrens?.length) return null
    return createElement(
      Teleport,
      { to: FLOATING_CONTAINER_SELECTOR },
      theme.floatingChildrens.map((C: Component, i: number) =>
        createElement(C, { key: i }),
      ),
    )
  })
}
