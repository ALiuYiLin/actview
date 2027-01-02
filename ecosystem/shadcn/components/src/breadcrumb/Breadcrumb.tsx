import type { AnchorHTMLAttributes, HTMLAttributes } from '@actview/jsx'
import { Primitive } from '@actview/reka-ui'

type BreadcrumbPartProps = HTMLAttributes & {
  class?: any
  as?: string
  asChild?: boolean
  scopedId?: string
  [key: string]: any
}

export interface BreadcrumbProps extends HTMLAttributes {
  class?: any
  as?: string
  asChild?: boolean
  scopedId?: string
  [key: string]: any
}

export function Breadcrumb(props: BreadcrumbProps) {
  const {
    class: className,
    children,
    as = 'nav',
    asChild = false,
    ...rest
  } = props
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      aria-label={rest['aria-label'] ?? 'breadcrumb'}
      data-slot="breadcrumb"
      class={['sd-breadcrumb', className]}
    >
      {children}
    </Primitive>
  )
}

export function BreadcrumbList(props: BreadcrumbPartProps) {
  const {
    class: className,
    children,
    as = 'ol',
    asChild = false,
    ...rest
  } = props
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      data-slot="breadcrumb-list"
      class={['sd-breadcrumb-list', className]}
    >
      {children}
    </Primitive>
  )
}

export function BreadcrumbItem(props: BreadcrumbPartProps) {
  const {
    class: className,
    children,
    as = 'li',
    asChild = false,
    ...rest
  } = props
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      data-slot="breadcrumb-item"
      class={['sd-breadcrumb-item', className]}
    >
      {children}
    </Primitive>
  )
}

export interface BreadcrumbLinkProps extends AnchorHTMLAttributes {
  class?: any
  as?: string
  asChild?: boolean
  scopedId?: string
  [key: string]: any
}

export function BreadcrumbLink(props: BreadcrumbLinkProps) {
  const {
    class: className,
    children,
    as = 'a',
    asChild = false,
    ...rest
  } = props
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      data-slot="breadcrumb-link"
      class={['sd-breadcrumb-link', className]}
    >
      {children}
    </Primitive>
  )
}

export function BreadcrumbPage(props: BreadcrumbPartProps) {
  const {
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
      role="link"
      aria-disabled="true"
      aria-current="page"
      data-slot="breadcrumb-page"
      class={['sd-breadcrumb-page', className]}
    >
      {children}
    </Primitive>
  )
}

export function BreadcrumbSeparator(props: BreadcrumbPartProps) {
  const {
    class: className,
    children,
    as = 'li',
    asChild = false,
    ...rest
  } = props
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-separator"
      class={['sd-breadcrumb-separator', className]}
    >
      {children ?? '/'}
    </Primitive>
  )
}

export function BreadcrumbEllipsis(props: BreadcrumbPartProps) {
  const {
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
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-ellipsis"
      class={['sd-breadcrumb-ellipsis', className]}
    >
      {children ?? '…'}
    </Primitive>
  )
}
