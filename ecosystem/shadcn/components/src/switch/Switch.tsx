import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { SwitchRoot, SwitchThumb as RekaSwitchThumb } from '@actview/reka-ui/switch'

function styled<P extends Record<string, any>>(base: ComponentFunction<P> | Component<P>, slot: string) {
  return defineComponent(function StyledPart(props: P) {
    return () => {
      const { class: className, ...rest } = props as P & { class?: ClassValue }
      return createElement(base, {
        ...rest,
        'data-slot': slot,
        class: ['sd-' + slot, className],
      })
    }
  }, slot)
}

export type { SwitchRootProps as SwitchProps, SwitchThumbProps } from '@actview/reka-ui/switch'
export const Switch = styled(SwitchRoot, 'switch')
export const SwitchThumb = styled(RekaSwitchThumb, 'switch-thumb')
