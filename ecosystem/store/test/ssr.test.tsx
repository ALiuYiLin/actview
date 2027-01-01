import { describe, expect, it } from 'vitest'
import { ref, renderToStringAsync } from 'actview'
import {
  createPinia,
  defineStore,
  piniaContext,
  setActivePinia,
} from '@actview/store'

describe('@actview/store SSR', () => {
  it('通过 piniaContext.Provider 使用指定 pinia，并从初始 state 恢复', async () => {
    const useCounter = defineStore('ssr-counter', () => {
      const count = ref(0)
      return { count }
    })

    const pinia = createPinia()
    pinia.state.value['ssr-counter'] = { count: 3 }

    // 故意让 active pinia 指向另一个实例，验证组件内优先使用 Context。
    setActivePinia(createPinia())

    function CounterView() {
      const store = useCounter()
      return <div>count: {store.count}</div>
    }

    const html = await renderToStringAsync(
      <piniaContext.Provider value={pinia}>
        <CounterView />
      </piniaContext.Provider>,
    )

    expect(html).toContain('count: <!-- -->3')
  })
})
