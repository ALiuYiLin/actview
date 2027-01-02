import type { HTMLAttributes } from '@actview/jsx'

type ScopedHTMLAttributes = HTMLAttributes & { scopedId?: string }

function withScope<T extends Record<string, any>>(
  props: T,
): Record<string, any> {
  const { scopedId, ...rest } = props as T & { scopedId?: string }
  return scopedId ? { ...rest, [scopedId]: '' } : rest
}

export function Table(props: ScopedHTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div data-slot="table-container" class="sd-table-container">
      <table
        {...withScope(rest)}
        data-slot="table"
        class={['sd-table', className]}
      >
        {children}
      </table>
    </div>
  )
}

export function TableHeader(props: ScopedHTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <thead
      {...withScope(rest)}
      data-slot="table-header"
      class={['sd-table-header', className]}
    >
      {children}
    </thead>
  )
}

export function TableBody(props: ScopedHTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <tbody
      {...withScope(rest)}
      data-slot="table-body"
      class={['sd-table-body', className]}
    >
      {children}
    </tbody>
  )
}

export function TableFooter(props: ScopedHTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <tfoot
      {...withScope(rest)}
      data-slot="table-footer"
      class={['sd-table-footer', className]}
    >
      {children}
    </tfoot>
  )
}

export function TableRow(props: ScopedHTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <tr
      {...withScope(rest)}
      data-slot="table-row"
      class={['sd-table-row', className]}
    >
      {children}
    </tr>
  )
}

export interface TableCellProps extends HTMLAttributes {
  colSpan?: number
  rowSpan?: number
  scopedId?: string
}

export function TableHead(props: TableCellProps) {
  const { class: className, children, ...rest } = props
  return (
    <th
      {...withScope(rest)}
      data-slot="table-head"
      class={['sd-table-head', className]}
    >
      {children}
    </th>
  )
}

export function TableCell(props: TableCellProps) {
  const { class: className, children, ...rest } = props
  return (
    <td
      {...withScope(rest)}
      data-slot="table-cell"
      class={['sd-table-cell', className]}
    >
      {children}
    </td>
  )
}

export function TableCaption(props: ScopedHTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <caption
      {...withScope(rest)}
      data-slot="table-caption"
      class={['sd-table-caption', className]}
    >
      {children}
    </caption>
  )
}
