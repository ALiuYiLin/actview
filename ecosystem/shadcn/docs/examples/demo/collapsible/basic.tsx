import { ChevronDown } from '@actview/lucide'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function CollapsibleBasic() {
  return (
    <Collapsible>
      <div class="sd-docs-demo-row">
        <CollapsibleTrigger>
          显示高级选项
          <ChevronDown />
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <p class="sd-docs-demo-muted">
          可以在这里开启审计日志、自定义域名和 Webhook
          回调。关闭时内容不会被渲染。
        </p>
      </CollapsibleContent>
    </Collapsible>
  )
}
