import type { HTMLAttributes } from '@actview/jsx'

export type BadgeVariant =
  | 'default'
  | 'secondary'
  | 'destructive'
  | 'outline'
  | 'ghost'
  | 'link'

export interface BadgeProps extends HTMLAttributes {
  variant?: BadgeVariant
  class?: any
}

export function Badge(props: BadgeProps) {
  const { variant = 'default', class: className, children, ...rest } = props
  return (
    <span
      {...rest}
      data-slot="badge"
      data-variant={variant}
      class={['sd-badge', className]}
    >
      {children}
    </span>
  )
}
