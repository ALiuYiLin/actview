import { describe, expect, it } from 'vitest'
import { defineComponent } from 'actview'
import {
  Camera,
  CameraIcon,
  Icon,
  LucideCamera,
  createLucideIcon,
  icons,
} from '@actview/lucide'
import { Camera as CameraFromIconsIndex } from '@actview/lucide/icons'
import CameraDefault from '@actview/lucide/icons/camera'
import { render } from './render'

describe('@actview/lucide exports', () => {
  it('exposes icon components from root, namespace and deep imports', () => {
    expect(CameraDefault).toBe(Camera)
    expect(CameraFromIconsIndex).toBe(Camera)
    expect(icons.Camera).toBe(Camera)
    expect(CameraIcon).toBe(Camera)
    expect(LucideCamera).toBe(Camera)
    expect((Camera as any).name).toBe('Camera')
    expect(typeof Icon).toBe('object')
    expect(typeof createLucideIcon).toBe('function')
  })

  it('renders a generated icon from the package root', () => {
    const App = defineComponent(() => () => (
      <Camera size={36} color="green" />
    ))
    const svg = render(App).container.querySelector('svg')!

    expect(svg.getAttribute('width')).toBe('36')
    expect(svg.getAttribute('height')).toBe('36')
    expect(svg.getAttribute('stroke')).toBe('green')
    expect(svg.getAttribute('class')).toContain('lucide-camera')
  })
})
