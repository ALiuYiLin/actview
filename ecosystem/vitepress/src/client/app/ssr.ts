// static-generation entry（node 构建期使用）
//
// Vue 原版用 vue/server-renderer 渲染整棵 app 树；ActView 版直接对
// VitePressApp 根组件 VNode 调用 renderToString（纯函数，无 DOM 依赖）。
// renderToString 对组件递归调用 __setup(props)()，onMounted 等副作用
// 不执行；Layout 树中的浏览器访问均有 inBrowser 守卫（见 composables）。
//
// teleports/vpSocialIcons：ActView 无 SSR teleports 收集机制，但
// Theme.floatingChildrens（浮动组件）会被单独序列化进 teleports.body，
// 由 render.ts 的 <body>${teleports?.body || ''}</body> 注入点输出；
// FloatingHost 在 SSR 下渲染 null，#app 内不重复输出。

import { renderToString } from 'actview'
import { Fragment, createElement } from '@actview/jsx'
import type { SSGContext } from '../shared'
import { createApp, VitePressApp, Theme } from './index'
import { FLOATING_CONTAINER_CLASS } from './floating'
import { vpSocialIcons } from '../theme-default/support/social-icons'

// The ActView client keeps router/data in module-level singletons (it has no
// provide/inject). Static generation may call render() concurrently for
// different pages; without serialization those singletons are overwritten and
// pages can render as 404. Queue SSR calls so each page gets a stable route and
// page-data snapshot.
let ssrRenderQueue: Promise<unknown> = Promise.resolve()

export function render(path: string): Promise<SSGContext> {
  const run = ssrRenderQueue.then(() => renderInternal(path))
  ssrRenderQueue = run.catch(() => {})
  return run
}

async function renderInternal(path: string): Promise<SSGContext> {
  const { router } = await createApp()
  await router.go(path)
  const vnode = createElement(VitePressApp, null)
  vpSocialIcons.clear()
  const content = renderToString(vnode)

  // 浮动组件：SSR 序列化进 <body> 下 .floating-comps 容器
  //（客户端 mountTeleport 挂载前 ensureFloatingContainer 会清空容器，
  // 与 #app 的 host.innerHTML = '' 同理，不会重复）
  let teleports: SSGContext['teleports'] = {}
  if (Theme.floatingChildrens?.length) {
    teleports = {
      body: `<div class="${FLOATING_CONTAINER_CLASS}">${renderToString(
        createElement(
          Fragment,
          null,
          Theme.floatingChildrens.map((C, i) => createElement(C, { key: i })),
        ),
      )}</div>`,
    }
  }

  const usedSocialIcons = new Set(vpSocialIcons)
  vpSocialIcons.clear()
  return { content, teleports, vpSocialIcons: usedSocialIcons }
}
