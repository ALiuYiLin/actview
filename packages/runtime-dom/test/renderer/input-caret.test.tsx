// ============================================================
// 受控 input 值写入与光标行为
// 运行：pnpm exec vitest run test/renderer/input-caret.test.tsx
//
// 对齐 React / Vue 等主流框架：值变化时只写 el.value，不恢复旧选区；
// 值未变化时不写 DOM，光标不受影响。
// ============================================================

import { describe, it, expect } from 'vitest'
import { reactive, nextTick } from '@actview/reactivity'
import { createApp } from '@actview/runtime-dom'

function mount(containerId: string, component: any) {
  const host = document.createElement('div')
  host.id = containerId.slice(1)
  document.body.appendChild(host)
  createApp(component).mount(containerId)
  return host
}

describe('受控 input 值写入与光标行为', () => {
  it('值变化时只写 el.value，光标交给浏览器；值未变化时不动 DOM', async () => {
    const state = reactive({ text: 'abc', tick: 0 })

    function InputApp() {
      return (
        <div class="input-app">
          <input
            value={state.text}
            onInput={(event) => {
              state.text = event.target.value
            }}
          />
          <span>{state.tick}</span>
        </div>
      )
    }

    const host = mount('#s9', InputApp)
    const inputEl = host.querySelector('input') as HTMLInputElement
    expect(inputEl.value).toBe('abc')

    inputEl.focus()
    inputEl.setSelectionRange(1, 1)

    // 只改变无关状态：受控值未变化，不写 DOM，选区保持不变。
    state.tick += 1
    await nextTick()
    expect(inputEl.selectionStart).toBe(1)
    expect(inputEl.selectionEnd).toBe(1)

    // 整体替换受控值：只写 el.value，不恢复旧选区；
    // happy-dom / 主流浏览器会把光标放到新值末尾。
    state.text = 'aXc'
    await nextTick()
    expect(inputEl.value).toBe('aXc')
    expect(inputEl.selectionStart).toBe(3)
    expect(inputEl.selectionEnd).toBe(3)
  })
})
