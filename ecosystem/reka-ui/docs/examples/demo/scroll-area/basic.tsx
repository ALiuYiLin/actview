import './basic.scoped.css'
import {
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '@actview/reka-ui/scroll-area'

const rows = Array.from({ length: 12 }, (_, index) => `列表项 ${index + 1}`)

export default function ScrollAreaBasic() {
  return (
    <div class="rv-demo">
      <ScrollAreaRoot class="rv-scroll-root" type="always">
        <ScrollAreaViewport class="rv-scroll-viewport">
          <ul class="rv-scroll-list">
            {rows.map((row) => (
              <li key={row} class="rv-scroll-row">
                {row}
              </li>
            ))}
          </ul>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar
          class="rv-scroll-bar"
          orientation="vertical"
        >
          <ScrollAreaThumb class="rv-scroll-thumb" />
        </ScrollAreaScrollbar>
      </ScrollAreaRoot>
      <p class="rv-muted">
        在列表上滚动滚轮、拖动右侧滚动条或使用键盘滚动。
      </p>
    </div>
  )
}
