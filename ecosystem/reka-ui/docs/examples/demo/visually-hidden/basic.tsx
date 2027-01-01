import './basic.scoped.css'
import { VisuallyHidden } from '@actview/reka-ui/visually-hidden'

export default function VisuallyHiddenDemo() {
  return (
    <div class="rv-demo">
      <button type="button" class="rv-button rv-search-button">
        <span aria-hidden="true">🔍</span>
        <VisuallyHidden>搜索文档</VisuallyHidden>
      </button>
      <p class="rv-muted">
        按钮视觉上只显示图标，屏幕阅读器会读出“搜索文档”。
      </p>
    </div>
  )
}
