import type { HTMLAttributes } from '@actview/jsx'
import { Primitive } from '@actview/reka-ui'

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
  as?: string
  asChild?: boolean
  scopedId?: string
  [key: string]: any
}

export function Badge(props: BadgeProps) {
  const {
    variant = 'default',
    class: className,
    children,
    as = 'span',
    asChild = false,
    ...rest
  } = props
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      data-slot="badge"
      data-variant={variant}
      class={['sd-badge', className]}
    >
      {children}
    </Primitive>
  )
}
