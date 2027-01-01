import { Badge } from '@actview/shadcn'
import './basic.scoped.css'

export default function BadgeBasic() {
  return (
    <div class="sd-docs-demo">
      <div class="sd-docs-demo-row">
        <Badge>默认</Badge>
        <Badge variant="secondary">次要</Badge>
        <Badge variant="outline">描边</Badge>
        <Badge variant="destructive">错误</Badge>
        <Badge variant="ghost">幽灵</Badge>
        <Badge variant="link">链接</Badge>
      </div>
    </div>
  )
}
