import { defineComponent } from 'actview'
import { VisuallyHidden } from './VisuallyHidden'

export interface VisuallyHiddenInputProps {
  name: string
  type?: string
  value?: string | number | boolean | null
  checked?: boolean
  required?: boolean
  disabled?: boolean
  feature?: 'focusable' | 'fully-hidden'
  [key: string]: any
}

/**
 * Native input wrapper for form twins. Primitive scalar values are supported;
 * use a custom input directly for grouped array/object serialization.
 */
export const VisuallyHiddenInput = defineComponent(function VisuallyHiddenInput(
  props: VisuallyHiddenInputProps,
) {
  return () => {
    const {
      name,
      type,
      value,
      checked,
      required,
      disabled,
      feature = 'fully-hidden',
      ...rest
    } = props
    return (
      <VisuallyHidden
        {...rest}
        as="input"
        feature={feature}
        name={name}
        type={type}
        value={value == null ? undefined : String(value)}
        checked={checked === true}
        required={required === true}
        disabled={disabled === true}
      />
    )
  }
}, 'VisuallyHiddenInput')
