import { AspectRatio } from '@actview/shadcn'
import './basic.scoped.css'

export default function AspectRatioBasic() {
  return (
    <div class="sd-docs-demo">
      <div class="sd-docs-demo-card">
        <AspectRatio ratio={16 / 9}>
          <div class="sd-docs-demo-media">16 : 9</div>
        </AspectRatio>
      </div>
    </div>
  )
}
