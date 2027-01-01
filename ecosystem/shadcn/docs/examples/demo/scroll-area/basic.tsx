import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function ScrollAreaBasic() {
  return (
    <ScrollArea class="sd-docs-demo-scroll" type="always">
      <ScrollAreaViewport>
        <div class="sd-docs-demo-scroll-content">
          {Array.from({ length: 12 }).map((_, index) => (
            <p key={index}>第 {index + 1} 条记录：可以上下滚动查看全部内容。</p>
          ))}
        </div>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  )
}
