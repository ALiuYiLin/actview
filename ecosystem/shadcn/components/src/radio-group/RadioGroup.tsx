import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { RadioGroupIndicator as RekaRadioGroupIndicator, RadioGroupItem as RekaRadioGroupItem, RadioGroupRoot } from '@actview/reka-ui/radio-group'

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

export type {
  RadioGroupIndicatorProps,
  RadioGroupItemProps,
  RadioGroupRootProps as RadioGroupProps,
} from '@actview/reka-ui/radio-group'
export const RadioGroup = styled(RadioGroupRoot, 'radio-group')
export const RadioGroupItem = styled(RekaRadioGroupItem, 'radio-group-item')
export const RadioGroupIndicator = styled(RekaRadioGroupIndicator, 'radio-group-indicator')
