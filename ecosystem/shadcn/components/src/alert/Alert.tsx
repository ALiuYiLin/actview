import type { HTMLAttributes } from '@actview/jsx'
import { Primitive } from '@actview/reka-ui'

export type AlertVariant = 'default' | 'destructive'

export interface AlertProps extends HTMLAttributes {
  variant?: AlertVariant
  class?: any
  as?: string
  asChild?: boolean
  scopedId?: string
  [key: string]: any
}

export function Alert(props: AlertProps) {
  const {
    variant = 'default',
    class: className,
    children,
    as = 'div',
    asChild = false,
    ...rest
  } = props
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      role={rest.role ?? 'alert'}
      data-slot="alert"
      data-variant={variant}
      class={['sd-alert', className]}
    >
      {children}
    </Primitive>
  )
}

export interface AlertTitleProps extends HTMLAttributes {
  class?: any
  as?: string
  asChild?: boolean
  scopedId?: string
  [key: string]: any
}

export function AlertTitle(props: AlertTitleProps) {
  const {
    class: className,
    children,
    as = 'div',
    asChild = false,
    ...rest
  } = props
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      data-slot="alert-title"
      class={['sd-alert-title', className]}
    >
      {children}
    </Primitive>
  )
}

export interface AlertDescriptionProps extends HTMLAttributes {
  class?: any
  as?: string
  asChild?: boolean
  scopedId?: string
  [key: string]: any
}

export function AlertDescription(props: AlertDescriptionProps) {
  const {
    class: className,
    children,
    as = 'div',
    asChild = false,
    ...rest
  } = props
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      data-slot="alert-description"
      class={['sd-alert-description', className]}
    >
      {children}
    </Primitive>
  )
}
