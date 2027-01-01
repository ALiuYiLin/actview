import { Progress, ProgressIndicator } from '@actview/shadcn'
import './basic.scoped.css'

export default function ProgressBasic() {
  return (
    <div class="sd-docs-demo">
      <div class="sd-docs-demo-row">
        <span>上传进度</span>
        <span class="sd-docs-demo-muted">66%</span>
      </div>
      <Progress modelValue={66}>
        <ProgressIndicator />
      </Progress>
    </div>
  )
}
