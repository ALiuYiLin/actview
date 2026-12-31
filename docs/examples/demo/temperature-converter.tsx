import { computed, ref } from 'actview'

const panelStyle =
  'display:flex;align-items:center;flex-wrap:wrap;gap:16px;padding:16px;' +
  'border:1px solid var(--vp-c-border);border-radius:8px;' +
  'background:var(--vp-c-bg-soft);color:var(--vp-c-text-1)'

const labelStyle = 'display:flex;align-items:center;gap:8px;font-size:14px'

const inputStyle =
  'width:120px;padding:6px 10px;border:1px solid var(--vp-c-border);' +
  'border-radius:6px;background:var(--vp-c-bg);color:var(--vp-c-text-1)'

function parseNumber(value: string): number {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

export default function TemperatureConverter() {
  const celsius = ref(20)
  const fahrenheit = computed({
    get: () => round2((celsius.value * 9) / 5 + 32),
    set: (value: number) => {
      celsius.value = round2(((value - 32) * 5) / 9)
    },
  })

  function updateCelsius(value: string) {
    celsius.value = parseNumber(value)
  }

  function updateFahrenheit(value: string) {
    fahrenheit.value = parseNumber(value)
  }

  return (
    <div style={panelStyle}>
      <label style={labelStyle}>
        摄氏（°C）
        <input
          type="number"
          style={inputStyle}
          value={celsius.value}
          onInput={(e) => updateCelsius(e.target.value)}
        />
      </label>
      <label style={labelStyle}>
        华氏（°F）
        <input
          type="number"
          style={inputStyle}
          value={fahrenheit.value}
          onInput={(e) => updateFahrenheit(e.target.value)}
        />
      </label>
      <p style="margin:0;color:var(--vp-c-text-2);font-size:13px">
        当前温度：{celsius.value}°C = {fahrenheit.value}°F
      </p>
    </div>
  )
}
