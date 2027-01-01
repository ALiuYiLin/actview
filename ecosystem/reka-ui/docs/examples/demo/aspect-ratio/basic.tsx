import './basic.scoped.css'
import { AspectRatio } from '@actview/reka-ui/aspect-ratio'

export default function AspectRatioDemo() {
  return (
    <div class="rv-demo">
      <AspectRatio ratio={16 / 9}>
        <div class="rv-ratio-fill">16 : 9</div>
      </AspectRatio>
      <p class="rv-muted">
        AspectRatio 用 padding-bottom 保持比例，内部内容绝对定位铺满。
      </p>
    </div>
  )
}
