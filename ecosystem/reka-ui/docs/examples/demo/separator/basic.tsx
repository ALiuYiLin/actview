import './basic.scoped.css'
import { Separator } from '@actview/reka-ui/separator'

export default function SeparatorDemo() {
  return (
    <div class="rv-demo">
      <div class="rv-demo-row">
        <span>ActView</span>
        <Separator orientation="vertical" class="rv-separator-vertical" />
        <span>无障碍组件</span>
      </div>
      <Separator class="rv-separator" />
      <p class="rv-muted">
        两条分隔线默认具有 separator 语义；装饰性分隔线可使用 decorative。
      </p>
    </div>
  )
}
