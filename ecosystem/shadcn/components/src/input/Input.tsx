import type { InputHTMLAttributes } from '@actview/jsx'

function withScope<T extends Record<string, any>>(
  props: T,
): Record<string, any> {
  const { scopedId, ...rest } = props as T & { scopedId?: string }
  return scopedId ? { ...rest, [scopedId]: '' } : rest
}

export interface InputProps extends InputHTMLAttributes {
  class?: any
  scopedId?: string
}

export function Input(props: InputProps) {
  const { class: className, ...rest } = props
  return (
    <input
      {...withScope(rest)}
      data-slot="input"
      class={['sd-input', className]}
    />
  )
}
