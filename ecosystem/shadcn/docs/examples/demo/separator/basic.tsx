import { Separator } from '@actview/shadcn'
import './basic.scoped.css'

export default function SeparatorBasic() {
  return (
    <div class="sd-docs-demo">
      <div class="sd-docs-demo-field">
        <strong>ActView shadcn</strong>
        <p class="sd-docs-demo-muted">原生交互底座与完整主题样式。</p>
      </div>
      <Separator />
      <div class="sd-docs-demo-row">
        <span>文档</span>
        <span class="sd-docs-demo-vsep">
          <Separator orientation="vertical" />
        </span>
        <span>组件</span>
        <span class="sd-docs-demo-vsep">
          <Separator orientation="vertical" />
        </span>
        <span>主题</span>
      </div>
    </div>
  )
}
