import './basic.scoped.css'
import { ref } from 'actview'
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from '@actview/reka-ui/collapsible'

export default function CollapsibleBasic() {
  const open = ref(false)

  return (
    <div class="rv-demo">
      <CollapsibleRoot
        open={open.value}
        onOpenChange={(next) => {
          open.value = next
        }}
        class="rv-collapsible"
      >
        <CollapsibleTrigger class="rv-collapsible-trigger">
          <span>高级通知设置</span>
          <span aria-hidden="true" class="rv-collapsible-symbol">
            {open.value ? '−' : '+'}
          </span>
        </CollapsibleTrigger>
        <CollapsibleContent class="rv-collapsible-content">
          <p>关闭后会停止发送摘要邮件，但安全提醒仍会保留。</p>
          <p>这些设置可以随时在通知中心重新开启。</p>
        </CollapsibleContent>
      </CollapsibleRoot>
      <p class="rv-muted">
        当前 open：<code class="rv-code">{String(open.value)}</code>
      </p>
    </div>
  )
}
