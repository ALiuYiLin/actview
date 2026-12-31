import { createContext, reactive, useContext } from 'actview'

type Theme = 'light' | 'dark'

interface ThemeState {
  theme: Theme
}

const ThemeContext = createContext<ThemeState>(
  reactive<ThemeState>({ theme: 'light' }),
)

const panelStyle =
  'display:flex;align-items:center;flex-wrap:wrap;gap:12px;padding:16px;' +
  'border:1px solid var(--vp-c-border);border-radius:8px;' +
  'background:var(--vp-c-bg-soft);color:var(--vp-c-text-1)'

const buttonStyle =
  'border:1px solid var(--vp-c-brand-1);border-radius:8px;padding:6px 14px;' +
  'background:var(--vp-c-bg);color:var(--vp-c-brand-1);cursor:pointer'

function badgeStyle(theme: Theme): string {
  return theme === 'dark'
    ? 'padding:4px 10px;border-radius:999px;font-size:13px;background:#1e293b;color:#f8fafc'
    : 'padding:4px 10px;border-radius:999px;font-size:13px;background:#e2e8f0;color:#0f172a'
}

function ThemeBadge() {
  const state = useContext(ThemeContext)

  return (
    <span style={badgeStyle(state.theme)}>
      子组件读到：{state.theme === 'dark' ? '深色主题' : '浅色主题'}
    </span>
  )
}

export default function ThemeContextDemo() {
  const state = reactive<ThemeState>({ theme: 'light' })

  function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light'
  }

  return (
    <ThemeContext.Provider value={state}>
      <div style={panelStyle}>
        <ThemeBadge />
        <button type="button" style={buttonStyle} onClick={toggleTheme}>
          切换主题
        </button>
      </div>
    </ThemeContext.Provider>
  )
}
