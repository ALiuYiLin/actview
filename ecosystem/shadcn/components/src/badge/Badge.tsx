import type { HTMLAttributes } from '@actview/jsx'

function withScope<T extends Record<string, any>>(props: T): Record<string, any> {
  const { scopedId, ...rest } = props as T & { scopedId?: string }
  return scopedId ? { ...rest, [scopedId]: '' } : rest
}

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
  scopedId?: string
}

export function Badge(props: BadgeProps) {
  const { variant = 'default', class: className, children, ...rest } = props
  return (
    <span
      {...withScope(rest)}
      data-slot="badge"
      data-variant={variant}
      class={['sd-badge', className]}
    >
      {children}
    </span>
  )
}
