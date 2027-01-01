import type { HTMLAttributes } from '@actview/jsx'

export interface CommandSeparatorProps extends HTMLAttributes {
  class?: any
}

export function CommandSeparator(props: CommandSeparatorProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      role="separator"
      data-slot="command-separator"
      class={['sd-command-separator', className]}
    >
      {children}
    </div>
  )
}
