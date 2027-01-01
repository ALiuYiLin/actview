import type { HTMLAttributes } from '@actview/jsx'

export function MenubarShortcut(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <span
      {...rest}
      data-slot="menubar-shortcut"
      class={['sd-menubar-shortcut', className]}
    >
      {children}
    </span>
  )
}
