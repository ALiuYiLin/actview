import {
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipTrigger,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function TooltipBasic() {
  return (
    <TooltipProvider delayDuration={100}>
      <div class="sd-docs-demo-row">
        <Tooltip>
          <TooltipTrigger>悬停查看提示</TooltipTrigger>
          <TooltipPortal>
            <TooltipContent side="top" sideOffset={6}>
              这是通过 Reka UI 提供的提示内容。
            </TooltipContent>
          </TooltipPortal>
        </Tooltip>
        <span class="sd-docs-demo-muted">
          也可以通过键盘聚焦触发器来打开提示。
        </span>
      </div>
    </TooltipProvider>
  )
}
