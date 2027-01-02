import type { HTMLAttributes } from '@actview/jsx'
import { Primitive } from '@actview/reka-ui'

export interface CardProps extends HTMLAttributes {
  class?: any
  as?: string
  asChild?: boolean
  scopedId?: string
  [key: string]: any
}

export function Card(props: CardProps) {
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
      data-slot="card"
      class={['sd-card', className]}
    >
      {children}
    </Primitive>
  )
}

export function CardHeader(props: CardProps) {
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
      data-slot="card-header"
      class={['sd-card-header', className]}
    >
      {children}
    </Primitive>
  )
}

export function CardTitle(props: CardProps) {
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
      data-slot="card-title"
      class={['sd-card-title', className]}
    >
      {children}
    </Primitive>
  )
}

export function CardDescription(props: CardProps) {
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
      data-slot="card-description"
      class={['sd-card-description', className]}
    >
      {children}
    </Primitive>
  )
}

export function CardAction(props: CardProps) {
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
      data-slot="card-action"
      class={['sd-card-action', className]}
    >
      {children}
    </Primitive>
  )
}

export function CardContent(props: CardProps) {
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
      data-slot="card-content"
      class={['sd-card-content', className]}
    >
      {children}
    </Primitive>
  )
}

export function CardFooter(props: CardProps) {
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
      data-slot="card-footer"
      class={['sd-card-footer', className]}
    >
      {children}
    </Primitive>
  )
}
