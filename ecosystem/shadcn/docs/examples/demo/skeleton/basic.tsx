import { Skeleton } from '@actview/shadcn'
import './basic.scoped.css'

export default function SkeletonBasic() {
  return (
    <div class="sd-docs-demo-row sd-docs-demo-skeleton-layout">
      <Skeleton class="sd-docs-demo-skeleton-avatar" />
      <div class="sd-docs-demo-skeleton-lines">
        <Skeleton class="sd-docs-demo-skeleton-title" />
        <Skeleton class="sd-docs-demo-skeleton-line" />
        <Skeleton class="sd-docs-demo-skeleton-line sd-docs-demo-skeleton-short" />
      </div>
    </div>
  )
}
