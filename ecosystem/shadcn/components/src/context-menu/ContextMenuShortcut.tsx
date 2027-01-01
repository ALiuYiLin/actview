import type { HTMLAttributes } from '@actview/jsx'

export function ContextMenuShortcut(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <span
      {...rest}
      data-slot="context-menu-shortcut"
      class={['sd-context-menu-shortcut', className]}
    >
      {children}
    </span>
  )
}
