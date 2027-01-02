import type { TextareaHTMLAttributes } from '@actview/jsx'

function withScope<T extends Record<string, any>>(
  props: T,
): Record<string, any> {
  const { scopedId, ...rest } = props as T & { scopedId?: string }
  return scopedId ? { ...rest, [scopedId]: '' } : rest
}

export interface TextareaProps extends TextareaHTMLAttributes {
  class?: any
  scopedId?: string
}

export function Textarea(props: TextareaProps) {
  const { class: className, ...rest } = props
  return (
    <textarea
      {...withScope(rest)}
      data-slot="textarea"
      class={['sd-textarea', className]}
    />
  )
}
