import { reactive } from 'actview'

export function App() {
  const state = reactive({ count: 0 })

  return (
    <main class="playground">
      <h1>ActView Playground</h1>
      <p class="subtitle">六包架构 · CSR 最小运行入口</p>
      <button onClick={() => state.count++}>count: {state.count}</button>
    </main>
  )
}
