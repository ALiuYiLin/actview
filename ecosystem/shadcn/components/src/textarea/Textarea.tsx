import type { TextareaHTMLAttributes } from '@actview/jsx'

export interface TextareaProps extends TextareaHTMLAttributes {
  class?: any
}

export function Textarea(props: TextareaProps) {
  const { class: className, ...rest } = props
  return (
    <textarea {...rest} data-slot="textarea" class={['sd-textarea', className]} />
  )
}
