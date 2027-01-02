import type { AnchorHTMLAttributes, HTMLAttributes } from '@actview/jsx'
import { Primitive } from '@actview/reka-ui'

function withScope<T extends Record<string, any>>(props: T): Record<string, any> {
  const { scopedId, ...rest } = props as T & { scopedId?: string }
  return scopedId ? { ...rest, [scopedId]: '' } : rest
}

export interface BreadcrumbProps extends HTMLAttributes {
  class?: any
  scopedId?: string
}

export function Breadcrumb(props: BreadcrumbProps) {
  const { class: className, children, ...rest } = props
  return (
    <nav
      {...withScope(rest)}
      aria-label={rest['aria-label'] ?? 'breadcrumb'}
      data-slot="breadcrumb"
      class={['sd-breadcrumb', className]}
    >
      {children}
    </nav>
  )
}

export function BreadcrumbList(props: HTMLAttributes & { scopedId?: string }) {
  const { class: className, children, ...rest } = props
  return (
    <ol {...withScope(rest)} data-slot="breadcrumb-list" class={['sd-breadcrumb-list', className]}>
      {children}
    </ol>
  )
}

export function BreadcrumbItem(props: HTMLAttributes & { scopedId?: string }) {
  const { class: className, children, ...rest } = props
  return (
    <li {...withScope(rest)} data-slot="breadcrumb-item" class={['sd-breadcrumb-item', className]}>
      {children}
    </li>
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

export function BreadcrumbPage(props: HTMLAttributes & { scopedId?: string }) {
  const { class: className, children, ...rest } = props
  return (
    <span
      {...withScope(rest)}
      role="link"
      aria-disabled="true"
      aria-current="page"
      data-slot="breadcrumb-page"
      class={['sd-breadcrumb-page', className]}
    >
      {children}
    </span>
  )
}

export function BreadcrumbSeparator(props: HTMLAttributes & { scopedId?: string }) {
  const { class: className, children, ...rest } = props
  return (
    <li
      {...withScope(rest)}
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-separator"
      class={['sd-breadcrumb-separator', className]}
    >
      {children ?? '/'}
    </li>
  )
}

export function BreadcrumbEllipsis(props: HTMLAttributes & { scopedId?: string }) {
  const { class: className, children, ...rest } = props
  return (
    <span
      {...withScope(rest)}
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-ellipsis"
      class={['sd-breadcrumb-ellipsis', className]}
    >
      {children ?? '…'}
    </span>
  )
}
