import './basic.scoped.css'
import { ref } from 'actview'
import {
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from '@actview/reka-ui/popover'

export default function PopoverBasic() {
  const open = ref(false)

  return (
    <div class="rv-demo">
      <PopoverRoot
        open={open.value}
        onOpenChange={(next) => {
          open.value = next
        }}
      >
        <PopoverTrigger class="rv-button rv-button-primary">
          分享链接
        </PopoverTrigger>
        <PopoverPortal>
          <PopoverContent
            class="rv-popover-card"
            side="bottom"
            sideOffset={8}
          >
            <PopoverArrow class="rv-popover-arrow" />
            <h3 class="rv-popover-title">分享这个项目</h3>
            <label class="rv-popover-label" for="rv-share-url">
              只读链接
            </label>
            <input
              id="rv-share-url"
              class="rv-input"
              readOnly
              value="https://example.test/p/ada"
            />
            <div class="rv-popover-actions">
              <span class="rv-muted">任何拿到链接的人都可以查看。</span>
              <PopoverClose class="rv-button">完成</PopoverClose>
            </div>
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
      <p class="rv-muted">
        当前 open：<code class="rv-code">{String(open.value)}</code>
      </p>
    </div>
  )
}
