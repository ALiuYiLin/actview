import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { CheckboxIndicator as RekaCheckboxIndicator, CheckboxRoot } from '@actview/reka-ui/checkbox'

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

export type { CheckboxIndicatorProps, CheckboxRootProps as CheckboxProps } from '@actview/reka-ui/checkbox'
export const Checkbox = styled(CheckboxRoot, 'checkbox')
export const CheckboxIndicator = styled(RekaCheckboxIndicator, 'checkbox-indicator')
