import type { HTMLAttributes } from '@actview/jsx'

export interface CommandShortcutProps extends HTMLAttributes {
  class?: any
}

export function CommandShortcut(props: CommandShortcutProps) {
  const { class: className, children, ...rest } = props
  return (
    <span
      {...rest}
      data-slot="command-shortcut"
      class={['sd-command-shortcut', className]}
    >
      {children}
    </span>
  )
}
