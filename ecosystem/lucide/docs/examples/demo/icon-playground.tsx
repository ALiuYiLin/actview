import { ref } from 'actview'
import Camera from '@actview/lucide/icons/camera'
import Heart from '@actview/lucide/icons/heart'
import Search from '@actview/lucide/icons/search'
import Star from '@actview/lucide/icons/star'
import Bell from '@actview/lucide/icons/bell'
import Settings from '@actview/lucide/icons/settings'
import Moon from '@actview/lucide/icons/moon'
import Sun from '@actview/lucide/icons/sun'
import House from '@actview/lucide/icons/house'
import Music from '@actview/lucide/icons/music'
import MapPin from '@actview/lucide/icons/map-pin'
import Coffee from '@actview/lucide/icons/coffee'

const iconItems = [
  { name: 'Camera', Icon: Camera },
  { name: 'Heart', Icon: Heart },
  { name: 'Search', Icon: Search },
  { name: 'Star', Icon: Star },
  { name: 'Bell', Icon: Bell },
  { name: 'Settings', Icon: Settings },
  { name: 'Moon', Icon: Moon },
  { name: 'Sun', Icon: Sun },
  { name: 'House', Icon: House },
  { name: 'Music', Icon: Music },
  { name: 'MapPin', Icon: MapPin },
  { name: 'Coffee', Icon: Coffee },
]

const panelStyle =
  'padding:16px;border:1px solid var(--vp-c-border);border-radius:8px;' +
  'background:var(--vp-c-bg-soft);color:var(--vp-c-text-1)'

const controlsStyle =
  'display:flex;align-items:center;flex-wrap:wrap;gap:16px;margin-bottom:18px'

const labelStyle =
  'display:flex;align-items:center;gap:8px;font-size:13px;color:var(--vp-c-text-2)'

const gridStyle =
  'display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:12px'

const itemStyle =
  'display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 8px;' +
  'border:1px solid var(--vp-c-divider);border-radius:8px;background:var(--vp-c-bg);' +
  'font-size:12px;color:var(--vp-c-text-2)'

export default function IconPlayground() {
  const size = ref(32)
  const strokeWidth = ref(2)
  const color = ref('#2563eb')

  return (
    <div style={panelStyle}>
      <div style={controlsStyle}>
        <label style={labelStyle}>
          尺寸
          <input
            type="range"
            min="16"
            max="64"
            value={size.value}
            onChange={(event) => {
              size.value = Number(event.target.value)
            }}
          />
          <strong>{size.value}px</strong>
        </label>
        <label style={labelStyle}>
          描边
          <input
            type="range"
            min="1"
            max="4"
            step="0.5"
            value={strokeWidth.value}
            onChange={(event) => {
              strokeWidth.value = Number(event.target.value)
            }}
          />
          <strong>{strokeWidth.value}</strong>
        </label>
        <label style={labelStyle}>
          颜色
          <input
            type="color"
            value={color.value}
            onChange={(event) => {
              color.value = event.target.value
            }}
          />
          <code>{color.value}</code>
        </label>
      </div>

      <div style={gridStyle}>
        {iconItems.map(({ name, Icon }) => (
          <div key={name} style={itemStyle}>
            <Icon
              size={size.value}
              strokeWidth={strokeWidth.value}
              color={color.value}
            />
            <span>{name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
