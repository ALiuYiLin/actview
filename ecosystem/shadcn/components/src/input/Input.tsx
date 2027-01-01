import type { InputHTMLAttributes } from '@actview/jsx'

export interface InputProps extends InputHTMLAttributes {
  class?: any
}

export function Input(props: InputProps) {
  const { class: className, ...rest } = props
  return (
    <input {...rest} data-slot="input" class={['sd-input', className]} />
  )
}
