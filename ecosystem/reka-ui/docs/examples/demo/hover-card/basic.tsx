import './basic.scoped.css'
import {
  HoverCardArrow,
  HoverCardContent,
  HoverCardPortal,
  HoverCardRoot,
  HoverCardTrigger,
} from '@actview/reka-ui/hover-card'

export default function HoverCardBasic() {
  return (
    <div class="rv-demo">
      <HoverCardRoot openDelay={250} closeDelay={160}>
        <HoverCardTrigger asChild>
          <button class="rv-button rv-hover-trigger">@ada</button>
        </HoverCardTrigger>
        <HoverCardPortal>
          <HoverCardContent
            class="rv-hover-card"
            side="bottom"
            align="start"
            sideOffset={8}
          >
            <HoverCardArrow class="rv-hover-arrow" />
            <div class="rv-hover-head">
              <span class="rv-hover-avatar" aria-hidden="true">
                AL
              </span>
              <div>
                <strong class="rv-hover-name">Ada Lovelace</strong>
                <div class="rv-hover-handle">@ada · 维护者</div>
              </div>
            </div>
            <p class="rv-hover-bio">
              关注可访问性、数据可视化与开源社区。最近一次贡献在 2 小时前。
            </p>
          </HoverCardContent>
        </HoverCardPortal>
      </HoverCardRoot>
      <p class="rv-muted">
        悬停或聚焦触发器查看资料卡；鼠标移入内容不会让卡片消失。
      </p>
    </div>
  )
}
