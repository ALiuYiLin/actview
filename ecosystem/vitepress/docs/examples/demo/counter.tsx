import { defineComponent, ref } from 'actview'

const buttonStyle =
  'border:1px solid var(--vp-c-brand-1);border-radius:8px;padding:6px 14px;' +
  'background:var(--vp-c-bg);color:var(--vp-c-brand-1);cursor:pointer'

export default defineComponent(function Counter() {
  const count = ref(0)

  return () => (
    <div
      style="display:flex;align-items:center;flex-wrap:wrap;gap:12px"
    >
      <button
        type="button"
        style={buttonStyle}
        onClick={() => {
          count.value++
        }}
      >
        点击计数：{count.value}
      </button>
      <button
        type="button"
        style={buttonStyle}
        onClick={() => {
          count.value = 0
        }}
      >
        重置
      </button>
      <span style="color:var(--vp-c-text-2);font-size:13px">
        示例组件由 ActView 驱动，状态在客户端响应。
      </span>
    </div>
  )
})
