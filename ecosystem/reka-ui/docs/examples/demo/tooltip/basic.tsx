import './basic.scoped.css'
import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from '@actview/reka-ui/tooltip'

export default function TooltipBasic() {
  return (
    <div class="rv-demo">
      <TooltipProvider delayDuration={400} skipDelayDuration={300}>
        <div class="rv-tooltip-row">
          <TooltipRoot>
            <TooltipTrigger class="rv-button">保存草稿</TooltipTrigger>
            <TooltipPortal>
              <TooltipContent
                class="rv-tooltip-card"
                side="top"
                sideOffset={8}
              >
                <TooltipArrow class="rv-tooltip-arrow" />
                保存当前修改，但不会发布。
              </TooltipContent>
            </TooltipPortal>
          </TooltipRoot>
          <TooltipRoot>
            <TooltipTrigger class="rv-button rv-button-primary">
              发布版本
            </TooltipTrigger>
            <TooltipPortal>
              <TooltipContent
                class="rv-tooltip-card"
                side="top"
                sideOffset={8}
              >
                <TooltipArrow class="rv-tooltip-arrow" />
                发布后所有成员都会收到通知。
              </TooltipContent>
            </TooltipPortal>
          </TooltipRoot>
        </div>
      </TooltipProvider>
      <p class="rv-muted">
        悬停需要等待 provider 的延迟；焦点进入触发器时会立即显示。
      </p>
    </div>
  )
}
