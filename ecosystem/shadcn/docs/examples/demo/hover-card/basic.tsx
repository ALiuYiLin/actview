import {
  HoverCard,
  HoverCardContent,
  HoverCardPortal,
  HoverCardTrigger,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function HoverCardBasic() {
  return (
    <div class="sd-docs-demo-row">
      <HoverCard openDelay={80} closeDelay={120}>
        <HoverCardTrigger href="#profile">@adalovelace</HoverCardTrigger>
        <HoverCardPortal>
          <HoverCardContent>
            <strong>Ada Lovelace</strong>
            <p class="sd-docs-demo-muted">
              计算程序设计的先驱，感兴趣的方向包括数学、逻辑与早期计算。
            </p>
          </HoverCardContent>
        </HoverCardPortal>
      </HoverCard>
      <span class="sd-docs-demo-muted">把鼠标移到用户名上查看资料</span>
    </div>
  )
}
