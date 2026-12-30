import {
  defineComponent,
  getCurrentInstance,
} from '@actview/runtime-core'
import { getSuspenseContext } from '@actview/runtime-core/internal'
import type {
  InternalComponentInstance,
  InternalVNode,
  SuspenseContext,
} from '@actview/runtime-core/internal'
import { ref } from '@actview/reactivity'

// ============================================================
// Suspense + lazy — 异步组件加载
//   <Suspense fallback={<span>loading...</span>}>
//     <LazyComp />
//   </Suspense>
//   const LazyComp = lazy(() => import('./Comp'))
//
// 机制：
//   1. 模块级栈：Suspense 挂载时入栈、卸载时出栈
//   2. lazy 组件 setup 里向最近的 Suspense 注册（pending=true → 显示 fallback），
//      并启动 loader；未完成时渲染 null（占位）
//   3. loader 完成：lazy 内部 loaded ref 置真（重渲染真实组件）+
//      Suspense resolve（pending=false → 显示 children）
//   4. loader 拒绝：lazy render 抛错 → 交给 ErrorBoundary 处理
// ============================================================

const Fragment = Symbol.for('actview.fragment')
const ACTVIEW_ELEMENT_TYPE = Symbol.for('actview.element')
const Text = Symbol.for('actview.text')

export const Suspense = defineComponent(function (props: any) {
  const self = getCurrentInstance() as InternalComponentInstance
  const pending = ref(false)
  self.suspenseCtx = {
    register() {
      pending.value = true
    },
    resolve() {
      pending.value = false
    }
  }

  // children 始终挂载（pending 时 display:none 隐藏，不卸载），
  // fallback 在 pending 时追加显示 —— 避免异步组件被卸载重挂导致 setup 反复执行
  return () => {
    const children = props.children
    if (children == null) return pending.value ? (props.fallback ?? null) : null
    return {
      $$typeof: ACTVIEW_ELEMENT_TYPE,
      type: Fragment,
      key: null,
      ref: null,
      props: {
        children: [
          {
            $$typeof: ACTVIEW_ELEMENT_TYPE,
            type: 'div',
            key: null,
            ref: null,
            props: {
              style: pending.value ? { display: 'none' } : null,
              children: Array.isArray(children) ? children : [children]
            }
          },
          pending.value ? (props.fallback ?? null) : null
        ]
      }
    }
  }
})

function createVNode(type: any): InternalVNode {
  return {
    $$typeof: ACTVIEW_ELEMENT_TYPE,
    type,
    key: null,
    ref: null,
    props: null
  }
}

/**
 * 异步组件：loader 返回 Promise<组件>（组件需为 defineComponent 产物，
 * 即 { __setup }；模块 `import('./x')` 请用 m.default）
 */
export function lazy(loader: () => Promise<any>) {
  let comp: any = null
  let loadError: any = null
  let started = false
  const loaded = ref(false)

  const start = (ctx: SuspenseContext | null) => {
    if (started) return
    started = true
    ctx?.register()
    loader()
      .then((m: any) => {
        comp = m.default ?? m
        loaded.value = true
        ctx?.resolve()
      })
      .catch((e: any) => {
        loadError = e
        loaded.value = true
        ctx?.resolve()
      })
  }

  return defineComponent(function () {
    // 向最近的 Suspense 注册（无 Suspense 时 ctx 为 null，加载完成后直接渲染）
    start(
      getSuspenseContext(
        getCurrentInstance() as InternalComponentInstance | null,
      ),
    )

    return () => {
      if (loadError) throw loadError
      if (loaded.value && comp) return createVNode(comp)
      // 占位文本节点（零宽空格，不可见）——对齐 Vue async 组件 placeholder
      // （renderer.ts resolveAsyncComponentPlaceholder）：列表 diff / 锚点计算
      // 有稳定节点可定位。此前渲染 null 无 DOM：加载完成 subtree null→实节点
      // 挂载只能靠补丁式 nextSiblingVnode，且 SSR 输出为空、hydrate 无配对。
      return {
        $$typeof: ACTVIEW_ELEMENT_TYPE,
        type: Text,
        key: null,
        ref: null,
        props: { text: '\u200B' }
      }
    }
  })
}
