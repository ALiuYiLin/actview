import type { HTMLAttributes } from '@actview/jsx'

export interface SkeletonProps extends HTMLAttributes {
  class?: any
}

export function Skeleton(props: SkeletonProps) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} data-slot="skeleton" class={['sd-skeleton', className]}>
      {children}
    </div>
  )
}
