// ============================================================
// Vue 3.5 自动解包矩阵与内核能力
//   对照 packages/reactivity/src/baseHandlers.ts / collectionHandlers.ts / ref.ts
// ============================================================

import { describe, it, expect } from 'vitest'
import {
  reactive,
  shallowReactive,
  readonly,
  shallowReadonly,
  ref,
  shallowRef,
  computed,
  customRef,
  effect,
  stop,
  isRef,
} from '@actview/reactivity'

describe('Vue 3.5 自动解包规则', () => {
  it('reactive 深度解包嵌套 ref，写入写回原 ref', () => {
    const n = ref(1)
    const state = reactive({ n, nested: { n } })
    expect(state.n).toBe(1)
    expect((state.nested as any).n).toBe(1)
    state.n = 2
    expect(n.value).toBe(2)
    expect((state.nested as any).n).toBe(2)
  })

  it('shallowReactive 不解包顶层 ref，也不写回', () => {
    const n = ref(1)
    const state = shallowReactive({ n })
    expect(state.n).toBe(n)
    ;(state as any).n = 3
    expect(n.value).toBe(1)
    expect((state as any).n).toBe(3)
  })

  it('readonly 深度解包并保持嵌套只读', () => {
    const n = ref(1)
    const state = readonly({ n, inner: { x: 1 } })
    expect(state.n).toBe(1)
    ;(state as any).n = 2
    expect(n.value).toBe(1)
    ;(state as any).inner.x = 2
    expect((state as any).inner.x).toBe(1)
  })

  it('shallowReadonly 不解包顶层 ref（props 传递 ref 的语义）', () => {
    const n = ref(1)
    const state = shallowReadonly({ n })
    expect(state.n).toBe(n)
  })

  it('reactive 数组整数索引不解包 ref，赋值替换元素而非写回', () => {
    const n = ref(1)
    const arr = reactive([n])
    expect(isRef((arr as any)[0])).toBe(true)
    expect((arr as any)[0]).toBe(n)
    ;(arr as any)[0] = 5
    expect(n.value).toBe(1)
    expect((arr as any)[0]).toBe(5)
  })

  it('Map / Set 集合值不解包 ref', () => {
    const n = ref(1)
    const map = reactive(new Map<string, any>([['n', n]]))
    expect(isRef(map.get('n'))).toBe(true)
    expect(map.get('n').value).toBe(1)

    const set = reactive(new Set<any>([n]))
    const first = [...set][0]
    expect(isRef(first)).toBe(true)
    expect(first.value).toBe(1)
  })

  it('ref 对象值深度响应，shallowRef 不深包', () => {
    const inner = ref(2)
    const r = ref({ inner })
    expect((r.value as any).inner).toBe(2)
    const s = shallowRef({ inner })
    expect((s.value as any).inner).toBe(inner)
  })
})

describe('Vue 3.5 内核能力', () => {
  it('computed 下游：值未变化时不触发', () => {
    const source = ref(1)
    const parity = computed(() => source.value % 2)
    let runs = 0
    const runner = effect(() => {
      runs++
      parity.value
    })
    expect(runs).toBe(1)
    source.value = 3
    expect(runs).toBe(1)
    source.value = 4
    expect(runs).toBe(2)
    stop(runner)
  })

  it('customRef 自定义 track/trigger', () => {
    let value = 1
    const r = customRef<number>((track, trigger) => ({
      get() {
        track()
        return value
      },
      set(v) {
        value = v
        trigger()
      },
    }))
    let runs = 0
    const runner = effect(() => {
      runs++
      r.value
    })
    expect(runs).toBe(1)
    r.value = 2
    expect(runs).toBe(2)
    stop(runner)
  })

  it('effect 停止后不再响应', () => {
    const r = ref(0)
    let runs = 0
    const runner = effect(() => {
      runs++
      r.value
    })
    expect(runs).toBe(1)
    stop(runner)
    r.value = 1
    expect(runs).toBe(1)
  })
})
