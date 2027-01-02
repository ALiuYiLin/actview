// ============================================================
// 模板引用（VNode ref）验收测试（拆分自 test/template-ref.test.tsx 整文件 +
//   test/verify.test.tsx 场景 15 中 ref it）
// 运行：pnpm exec vitest run test/component/template-ref.test.tsx
// ============================================================

import { describe, it, expect } from 'vitest'
import { reactive, ref } from '@actview/reactivity'
import { createApp, defineComponent } from '@actview/runtime-dom'

// ---------- helpers（来自 test/template-ref.test.tsx）----------
const flush = () => new Promise((r) => setTimeout(r, 0))

let mountSeq = 0
function mount(component: any) {
  const host = document.createElement('div')
  host.id = 'tplref-host-' + mountSeq++
  document.body.appendChild(host)
  createApp(component).mount('#' + host.id)
  return host
}

// ---------- helpers（来自 test/verify.test.tsx，因 mount 签名不同而重命名）----------
/** 创建带容器 id 的宿主元素并挂载组件（来自 verify.test.tsx） */
function mountId(containerId: string, component: any) {
  const host = document.createElement('div')
  host.id = containerId.slice(1)
  document.body.appendChild(host)
  createApp(component).mount(containerId)
  return host
}

// ============================================================
// test/template-ref.test.tsx 整文件
// ============================================================
describe('模板引用（VNode ref）', () => {
  it('ref(null) Vue 风格：挂载后 .value 指向 DOM', () => {
    const inputRef = ref<HTMLElement | null>(null)
    function App() {
      return (
        <div>
          <input ref={inputRef} />
        </div>
      )
    }
    const host = mount(App)
    const input = host.querySelector('input')!
    expect(inputRef.value).toBe(input)
    expect(inputRef.value!.tagName).toBe('INPUT')
  })

  it('{ value } 对象形态：挂载后 .value 指向 DOM', () => {
    const elRef: { value: HTMLElement | null } = { value: null }
    function App() {
      return (
        <div>
          <input ref={elRef} />
        </div>
      )
    }
    const host = mount(App)
    expect(elRef.value).toBe(host.querySelector('input')!)
  })

  it('函数回调形态：挂载时回调收到 DOM 元素', () => {
    let captured: any = null
    function App() {
      return <input ref={(n: any) => (captured = n)} />
    }
    const host = mount(App)
    expect(captured).toBe(host.querySelector('input')!)
  })

  it('条件渲染切换：ref 随挂载/卸载更新与置 null', async () => {
    const elRef = ref<HTMLElement | null>(null)
    const state = ref(true)
    function App() {
      return <div>{state.value ? <input ref={elRef} /> : <span />}</div>
    }
    const host = mount(App)
    expect(elRef.value).toBe(host.querySelector('input')!)

    state.value = false
    await flush()
    expect(elRef.value).toBeNull() // 卸载 → 置 null
    expect(host.querySelector('input')).toBeNull()

    state.value = true
    await flush()
    expect(elRef.value).toBe(host.querySelector('input')!) // 重新挂载 → 重新赋值
  })

  it('组件 ref：指向组件实例而非 DOM', () => {
    const compRef = ref<any>(null)
    // 测试文件不经 babel 插件转换，defineComponent 内手动返回 render 函数
    // （应用代码里裸函数写法由插件自动包成 render）
    const Child = defineComponent(function () {
      return () => <span>child</span>
    })
    function App() {
      return <Child ref={compRef} />
    }
    const host = mount(App)
    expect(compRef.value).not.toBeNull()
    // 组件实例特征：有 update / subTree / isMounted
    expect(typeof compRef.value.update).toBe('function')
    expect(compRef.value.subTree?.el).toBe(host.querySelector('span')!)
  })

  it('响应式联动：render 读 ref.value，挂载赋值触发重渲染', async () => {
    const inputRef = ref<HTMLElement | null>(null)
    function App() {
      return (
        <div>
          <input ref={inputRef} />
          {inputRef.value ? <span class="ready">ready</span> : null}
        </div>
      )
    }
    const host = mount(App)
    // ref 赋值发生在挂载期间 → 触发依赖（render 里读了 inputRef.value）→ 一次重渲染
    await flush()
    const ready = host.querySelector('.ready')
    expect(ready).not.toBeNull()
    expect(ready!.textContent).toBe('ready')
  })

  it('ref 回调时整条祖先链已连接（前序插入，AI-002 修复）', () => {
    // 修复前：子元素 ref 在父 appendChild 之前触发 → isConnected=false
    // 修复后：前序插入 → 宿主元素先接入容器再挂子 → ref 触发时已连接
    const logs: Array<{ tag: string; connected: boolean }> = []
    function Deep() {
      // 组件层跨层：ref 在子组件内，祖先链含父组件宿主元素
      return (
        <div class="inner">
          <button
            ref={(n: any) =>
              logs.push({ tag: 'button', connected: n.isConnected })
            }
          >
            x
          </button>
        </div>
      )
    }
    function App() {
      return (
        <div class="outer">
          <Deep />
          <span
            ref={(n: any) =>
              logs.push({ tag: 'span', connected: n.isConnected })
            }
          />
        </div>
      )
    }
    mount(App)
    expect(logs).toEqual([
      { tag: 'button', connected: true },
      { tag: 'span', connected: true },
    ])
  })

  it('更新期切换元素 ref：旧 ref 置 null、新 ref 指向同一元素', async () => {
    const first = ref<HTMLElement | null>(null)
    const second = ref<HTMLElement | null>(null)
    const toggle = ref(false)
    function App() {
      return <input ref={toggle.value ? second : first} />
    }
    const host = mount(App)
    const input = host.querySelector('input')!
    expect(first.value).toBe(input)
    expect(second.value).toBeNull()

    toggle.value = true
    await flush()
    expect(first.value).toBeNull()
    expect(second.value).toBe(input)
  })

  it('更新期切换回调 ref：旧回调收到 null，新回调收到元素', async () => {
    const calls: Array<[string, any]> = []
    const toggle = ref(false)
    function App() {
      return (
        <input
          ref={
            toggle.value
              ? (n: any) => calls.push(['new', n])
              : (n: any) => calls.push(['old', n])
          }
        />
      )
    }
    const host = mount(App)
    const input = host.querySelector('input')!
    expect(calls).toEqual([['old', input]])

    toggle.value = true
    await flush()
    expect(calls).toEqual([
      ['old', input],
      ['old', null],
      ['new', input],
    ])
  })

  it('更新期切换组件 ref：实例复用，旧 ref 置 null、新 ref 指向同一实例', async () => {
    const first = ref<any>(null)
    const second = ref<any>(null)
    const toggle = ref(false)
    const Child = defineComponent(function () {
      return () => <span class="child-ref" />
    })
    function App() {
      return <Child ref={toggle.value ? second : first} />
    }
    const host = mount(App)
    const instance = first.value
    expect(instance).not.toBeNull()
    expect(second.value).toBeNull()

    toggle.value = true
    await flush()
    expect(first.value).toBeNull()
    expect(second.value).toBe(instance)
    expect(host.querySelector('.child-ref')).not.toBeNull()
  })

  it('组件根在元素与组件间切换：组件 ref 仍是同一实例', async () => {
    const state = reactive({ alt: false })
    const compRef = ref<any>(null)
    const Inner = defineComponent(function () {
      return () => <button class="inner-root" />
    })
    const Toggle = defineComponent(function () {
      return () => (state.alt ? <Inner /> : <button class="solo-root" />)
    })
    function App() {
      return <Toggle ref={compRef} />
    }
    const host = mount(App)
    const instance = compRef.value
    expect(instance).not.toBeNull()
    expect(host.querySelector('.solo-root')).not.toBeNull()

    state.alt = true
    await flush()
    expect(host.querySelector('.inner-root')).not.toBeNull()
    expect(compRef.value).toBe(instance)
  })

  it('组件卸载：组件 ref 置 null', async () => {
    const state = ref(true)
    const compRef = ref<any>(null)
    const Child = defineComponent(function () {
      return () => <span class="unmount-child" />
    })
    function App() {
      return <div>{state.value ? <Child ref={compRef} /> : null}</div>
    }
    mount(App)
    expect(compRef.value).not.toBeNull()
    expect(typeof compRef.value.update).toBe('function')

    state.value = false
    await flush()
    expect(compRef.value).toBeNull()
  })
})

// ============================================================
// test/verify.test.tsx — 场景 15：ref 模板引用指向 DOM
// ============================================================
describe('场景 15：错误边界 / Suspense / lazy / ref', () => {
  it('ref 模板引用指向 DOM', () => {
    let elRef: any = null
    function App() {
      return (
        <div>
          <input
            ref={(el: any) => {
              elRef = el
            }}
          />
        </div>
      )
    }
    const host = mountId('#s15b', App)
    expect(elRef).toBe(host.children[0].children[0])
    expect(elRef.tagName).toBe('INPUT')
  })
})
