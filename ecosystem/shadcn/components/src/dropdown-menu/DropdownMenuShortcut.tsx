import type { HTMLAttributes } from '@actview/jsx'

export function DropdownMenuShortcut(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <span
      {...rest}
      data-slot="dropdown-menu-shortcut"
      class={['sd-dropdown-menu-shortcut', className]}
    >
      {children}
    </span>
  )
}
