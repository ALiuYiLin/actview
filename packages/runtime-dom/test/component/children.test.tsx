// ============================================================
// children：默认 children 透传 / 函数 children（render-prop）
// ============================================================

import { describe, it, expect } from 'vitest'
import { createApp } from '@actview/runtime-dom'

/** 创建带 id 的宿主元素并挂载组件 */
function mount(containerId: string, component: any) {
  const host = document.createElement('div')
  host.id = containerId.slice(1)
  document.body.appendChild(host)
  createApp(component).mount(containerId)
  return host
}

/** 收集元素文本（含文本节点） */
function collectText(el: any): string {
  if (el == null) return ''
  if (el.nodeType === 3) return el.textContent ?? ''
  return Array.from(el.childNodes).map(collectText).join('')
}

// ------------------------------------------------------------
// children 透传 / render-prop
// ------------------------------------------------------------
describe('children 透传与 render-prop', () => {
  it('children 作为函数传入，组件内调用并传入作用域数据', () => {
    function List(props: any) {
      return (
        <ul>
          {props.items.map((item: string, i: number) => (
            <li key={item}>{props.children({ item, i })}</li>
          ))}
        </ul>
      )
    }
    function App() {
      return (
        <div>
          <List items={['a', 'b']}>
            {(scope: any) => (
              <b>
                {scope.i}:{scope.item}
              </b>
            )}
          </List>
        </div>
      )
    }
    const host = mount('#s14a', App)
    expect(collectText(host)).toContain('0:a')
    expect(collectText(host)).toContain('1:b')
  })
})
