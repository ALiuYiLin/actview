import { ref } from 'actview'

const panelStyle =
  'display:flex;align-items:center;flex-wrap:wrap;gap:12px;padding:16px;' +
  'border:1px solid var(--vp-c-border);border-radius:8px;' +
  'background:var(--vp-c-bg-soft);color:var(--vp-c-text-1)'

const buttonStyle =
  'border:1px solid var(--vp-c-brand-1);border-radius:8px;padding:6px 14px;' +
  'background:var(--vp-c-bg);color:var(--vp-c-brand-1);cursor:pointer'

export default function Counter() {
  const count = ref(0)

  return (
    <div style={panelStyle}>
      <strong style="font-size:20px;min-width:80px">计数：{count.value}</strong>
      <button
        type="button"
        style={buttonStyle}
        onClick={() => {
          count.value--
        }}
      >
        -1
      </button>
      <button
        type="button"
        style={buttonStyle}
        onClick={() => {
          count.value++
        }}
      >
        +1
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
    </div>
  )
}
