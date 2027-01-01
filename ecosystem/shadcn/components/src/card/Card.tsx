import type { HTMLAttributes } from '@actview/jsx'

function withScope<T extends Record<string, any>>(props: T): Record<string, any> {
  const { scopedId, ...rest } = props as T & { scopedId?: string }
  return scopedId ? { ...rest, [scopedId]: '' } : rest
}

export interface CardProps extends HTMLAttributes {
  class?: any
  scopedId?: string
}

export function Card(props: CardProps) {
  const { class: className, children, ...rest } = props
  return (
    <div {...withScope(rest)} data-slot="card" class={['sd-card', className]}>
      {children}
    </div>
  )
}

export function CardHeader(props: CardProps) {
  const { class: className, children, ...rest } = props
  return (
    <div {...withScope(rest)} data-slot="card-header" class={['sd-card-header', className]}>
      {children}
    </div>
  )
}

export function CardTitle(props: CardProps) {
  const { class: className, children, ...rest } = props
  return (
    <div {...withScope(rest)} data-slot="card-title" class={['sd-card-title', className]}>
      {children}
    </div>
  )
}

export function CardDescription(props: CardProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...withScope(rest)}
      data-slot="card-description"
      class={['sd-card-description', className]}
    >
      {children}
    </div>
  )
}

export function CardAction(props: CardProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...withScope(rest)}
      data-slot="card-action"
      class={['sd-card-action', className]}
    >
      {children}
    </div>
  )
}

export function CardContent(props: CardProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...withScope(rest)}
      data-slot="card-content"
      class={['sd-card-content', className]}
    >
      {children}
    </div>
  )
}

export function CardFooter(props: CardProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...withScope(rest)}
      data-slot="card-footer"
      class={['sd-card-footer', className]}
    >
      {children}
    </div>
  )
}
