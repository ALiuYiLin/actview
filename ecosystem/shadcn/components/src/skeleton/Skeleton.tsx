import type { HTMLAttributes } from '@actview/jsx'

function withScope<T extends Record<string, any>>(
  props: T,
): Record<string, any> {
  const { scopedId, ...rest } = props as T & { scopedId?: string }
  return scopedId ? { ...rest, [scopedId]: '' } : rest
}

export interface SkeletonProps extends HTMLAttributes {
  class?: any
  scopedId?: string
}

export function Skeleton(props: SkeletonProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...withScope(rest)}
      data-slot="skeleton"
      class={['sd-skeleton', className]}
    >
      {children}
    </div>
  )
}
