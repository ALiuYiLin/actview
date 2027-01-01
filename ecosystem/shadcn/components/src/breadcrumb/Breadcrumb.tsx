import type { AnchorHTMLAttributes, HTMLAttributes } from '@actview/jsx'

export interface BreadcrumbProps extends HTMLAttributes {
  class?: any
}

export function Breadcrumb(props: BreadcrumbProps) {
  const { class: className, children, ...rest } = props
  return (
    <nav
      {...rest}
      aria-label={rest['aria-label'] ?? 'breadcrumb'}
      data-slot="breadcrumb"
      class={['sd-breadcrumb', className]}
    >
      {children}
    </nav>
  )
}

export function BreadcrumbList(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <ol {...rest} data-slot="breadcrumb-list" class={['sd-breadcrumb-list', className]}>
      {children}
    </ol>
  )
}

export function BreadcrumbItem(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <li {...rest} data-slot="breadcrumb-item" class={['sd-breadcrumb-item', className]}>
      {children}
    </li>
  )
}

export interface BreadcrumbLinkProps extends AnchorHTMLAttributes {
  class?: any
}

export function BreadcrumbLink(props: BreadcrumbLinkProps) {
  const { class: className, children, ...rest } = props
  return (
    <a {...rest} data-slot="breadcrumb-link" class={['sd-breadcrumb-link', className]}>
      {children}
    </a>
  )
}

export function BreadcrumbPage(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <span
      {...rest}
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

export function BreadcrumbSeparator(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <li
      {...rest}
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-separator"
      class={['sd-breadcrumb-separator', className]}
    >
      {children ?? '/'}
    </li>
  )
}

export function BreadcrumbEllipsis(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <span
      {...rest}
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-ellipsis"
      class={['sd-breadcrumb-ellipsis', className]}
    >
      {children ?? '…'}
    </span>
  )
}
