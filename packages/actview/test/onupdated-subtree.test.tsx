// ============================================================
// onUpdated 时序语义验收（Vue 3 post-render 语义）
//   Outer / Inner 同轮更新后，onUpdated 进入 post-render 队列，
//   子组件 patch 已完成 → Outer 的 onUpdated 读到最新 DOM。
// 运行：pnpm exec vitest run test/onupdated-subtree.test.tsx
// ============================================================

import { describe, it, expect } from 'vitest'
import { createApp, nextTick, onUpdated, ref } from 'actview'

function mount(app: any) {
  const host = document.createElement('div')
  host.id = 'ou-host-' + Math.random().toString(36).slice(2)
  document.body.appendChild(host)
  createApp(app).mount('#' + host.id)
  return host
}

describe('onUpdated 时序悖论', () => {
  it('Outer 的 onUpdated 在子组件更新后读取最新 DOM', async () => {
    const id = ref('a')
    const reads: string[] = []
    function Inner(props: any) {
      return <input id={props.id} />
    }
    function Outer() {
      onUpdated(() => {
        reads.push((document.querySelector('input') as HTMLInputElement).id)
      })
      return <Inner id={id.value} />
    }
    const host = mount(Outer)
    id.value = 'b'
    await nextTick() // 完整 flush 后
    expect(reads[0]).toBe('b') // post-render：子组件 patch 已完成
    expect((document.querySelector('input') as HTMLInputElement).id).toBe('b')
  })

  it('修复：onUpdated 里 nextTick 延迟解析 → 读到新 DOM', async () => {
    const id = ref('a')
    const reads: string[] = []
    function Inner(props: any) {
      return <input id={props.id} />
    }
    function Outer() {
      onUpdated(() => {
        void nextTick(() => {
          reads.push((document.querySelector('input') as HTMLInputElement).id)
        })
      })
      return <Inner id={id.value} />
    }
    const host = mount(Outer)
    id.value = 'b'
    await nextTick()
    await nextTick()
    console.log('[debug] reads with nextTick =', JSON.stringify(reads))
    expect(reads[0]).toBe('b') // 延迟解析读到新值
  })
})
