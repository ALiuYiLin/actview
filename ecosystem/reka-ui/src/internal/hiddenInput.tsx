import { defineComponent } from 'actview'
import { jsx } from '@actview/jsx'
import { VISUALLY_HIDDEN_STYLE } from './visuallyHidden'

export interface HiddenInputProps {
  name: string
  type?: 'checkbox' | 'radio' | 'text'
  value?: unknown
  checked?: boolean
  disabled?: boolean
  required?: boolean
}

/**
 * A native form twin that stays outside the interactive control. It is hidden
 * visually and from assistive technology, matching the control's own name.
 */
export const HiddenInput = defineComponent(function HiddenInput(
  props: HiddenInputProps,
) {
  return () => {
    const type = props.type ?? 'checkbox'
    const value =
      type === 'text'
        ? props.value == null
          ? ''
          : String(props.value)
        : props.value === undefined
          ? 'on'
          : String(props.value)
    return jsx('input', {
      type,
      name: props.name,
      value,
      checked: type === 'text' ? undefined : props.checked === true,
      disabled: props.disabled === true,
      required: props.required === true,
      tabIndex: -1,
      'aria-hidden': 'true',
      'aria-label': props.name,
      'data-hidden': '',
      style: VISUALLY_HIDDEN_STYLE,
    })
  }
}, 'HiddenInput')
