import type { HTMLAttributes } from '@actview/jsx'

function withScope<T extends Record<string, any>>(props: T): Record<string, any> {
  const { scopedId, ...rest } = props as T & { scopedId?: string }
  return scopedId ? { ...rest, [scopedId]: '' } : rest
}

export type AlertVariant = 'default' | 'destructive'

export interface AlertProps extends HTMLAttributes {
  variant?: AlertVariant
  class?: any
  scopedId?: string
}

export function Alert(props: AlertProps) {
  const {
    variant = 'default',
    class: className,
    children,
    ...rest
  } = props
  return (
    <div
      {...withScope(rest)}
      role={rest.role ?? 'alert'}
      data-slot="alert"
      data-variant={variant}
      class={['sd-alert', className]}
    >
      {children}
    </div>
  )
}

export interface AlertTitleProps extends HTMLAttributes {
  class?: any
  scopedId?: string
}

export function AlertTitle(props: AlertTitleProps) {
  const { class: className, children, ...rest } = props
  return (
    <div {...withScope(rest)} data-slot="alert-title" class={['sd-alert-title', className]}>
      {children}
    </div>
  )
}

export interface AlertDescriptionProps extends HTMLAttributes {
  class?: any
  scopedId?: string
}

export function AlertDescription(props: AlertDescriptionProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...withScope(rest)}
      data-slot="alert-description"
      class={['sd-alert-description', className]}
    >
      {children}
    </div>
  )
}
