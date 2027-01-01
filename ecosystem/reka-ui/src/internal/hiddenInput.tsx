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
export function HiddenInput(props: HiddenInputProps) {
  const {
    name,
    type = 'checkbox',
    value,
    checked,
    disabled,
    required,
  } = props
  return (
    <input
      type={type}
      name={name}
      value={
        type === 'text'
          ? value == null
            ? ''
            : String(value)
          : value === undefined
            ? 'on'
            : String(value)
      }
      checked={type === 'text' ? undefined : checked === true}
      disabled={disabled === true}
      required={required === true}
      tabIndex={-1}
      aria-hidden="true"
      aria-label={name}
      data-hidden=""
      style={VISUALLY_HIDDEN_STYLE}
    />
  )
}
