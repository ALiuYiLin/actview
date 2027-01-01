import type { HTMLAttributes } from '@actview/jsx'

export type AlertVariant = 'default' | 'destructive'

export interface AlertProps extends HTMLAttributes {
  variant?: AlertVariant
  class?: any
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
      {...rest}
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
}

export function AlertTitle(props: AlertTitleProps) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} data-slot="alert-title" class={['sd-alert-title', className]}>
      {children}
    </div>
  )
}

export interface AlertDescriptionProps extends HTMLAttributes {
  class?: any
}

export function AlertDescription(props: AlertDescriptionProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="alert-description"
      class={['sd-alert-description', className]}
    >
      {children}
    </div>
  )
}
