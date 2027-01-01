import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { ProgressIndicator as RekaProgressIndicator, ProgressRoot } from '@actview/reka-ui/progress'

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

export type { ProgressIndicatorProps, ProgressRootProps as ProgressProps } from '@actview/reka-ui/progress'
export const Progress = styled(ProgressRoot, 'progress')
export const ProgressIndicator = styled(RekaProgressIndicator, 'progress-indicator')
