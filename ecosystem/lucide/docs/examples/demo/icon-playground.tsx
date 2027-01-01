import { ref } from 'actview'
import {
  Bell,
  Camera,
  Coffee,
  Heart,
  House,
  MapPin,
  Moon,
  Music,
  Search,
  Settings,
  SquareSquare,
  Star,
  Sun,
} from '@actview/lucide'
import './icon-playground.scoped.css'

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
  { name: 'SquareSquare', Icon: SquareSquare },
]

export default function IconPlayground() {
  const size = ref(32)
  const strokeWidth = ref(2)
  const color = ref('#2563eb')

  return (
    <div class="lucide-playground">
      <div class="lucide-playground__controls">
        <label class="lucide-playground__control">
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
        <label class="lucide-playground__control">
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
        <label class="lucide-playground__control">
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

      <div class="lucide-playground__grid">
        {iconItems.map(({ name, Icon }) => (
          <div key={name} class="lucide-playground__item">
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
