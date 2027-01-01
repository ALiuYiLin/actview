import type { HTMLAttributes } from '@actview/jsx'

export function Table(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div data-slot="table-container" class="sd-table-container">
      <table
        {...rest}
        data-slot="table"
        class={['sd-table', className]}
      >
        {children}
      </table>
    </div>
  )
}

export function TableHeader(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <thead {...rest} data-slot="table-header" class={['sd-table-header', className]}>
      {children}
    </thead>
  )
}

export function TableBody(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <tbody {...rest} data-slot="table-body" class={['sd-table-body', className]}>
      {children}
    </tbody>
  )
}

export function TableFooter(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <tfoot {...rest} data-slot="table-footer" class={['sd-table-footer', className]}>
      {children}
    </tfoot>
  )
}

export function TableRow(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <tr {...rest} data-slot="table-row" class={['sd-table-row', className]}>
      {children}
    </tr>
  )
}

export interface TableCellProps extends HTMLAttributes {
  colSpan?: number
  rowSpan?: number
}

export function TableHead(props: TableCellProps) {
  const { class: className, children, ...rest } = props
  return (
    <th {...rest} data-slot="table-head" class={['sd-table-head', className]}>
      {children}
    </th>
  )
}

export function TableCell(props: TableCellProps) {
  const { class: className, children, ...rest } = props
  return (
    <td {...rest} data-slot="table-cell" class={['sd-table-cell', className]}>
      {children}
    </td>
  )
}

export function TableCaption(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <caption {...rest} data-slot="table-caption" class={['sd-table-caption', className]}>
      {children}
    </caption>
  )
}
