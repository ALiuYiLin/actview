import './basic.scoped.css'
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
} from '@actview/reka-ui/avatar'

export default function AvatarDemo() {
  return (
    <div class="rv-demo">
      <div class="rv-avatar-row">
        <AvatarRoot class="rv-avatar">
          <AvatarImage
            src="/actview-logo.svg"
            alt="ActView"
            class="rv-avatar-image"
          />
          <AvatarFallback class="rv-avatar-fallback">AV</AvatarFallback>
        </AvatarRoot>
        <AvatarRoot class="rv-avatar">
          <AvatarImage
            src="data:image/png;base64,invalid-avatar"
            alt="加载失败示例"
            class="rv-avatar-image"
          />
          <AvatarFallback class="rv-avatar-fallback">FB</AvatarFallback>
        </AvatarRoot>
        <span class="rv-muted">左侧成功加载，右侧失败后显示 Fallback。</span>
      </div>
    </div>
  )
}
