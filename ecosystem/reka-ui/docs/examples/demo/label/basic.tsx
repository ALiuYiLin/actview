import './basic.scoped.css'
import { Label } from '@actview/reka-ui/label'

export default function LabelDemo() {
  return (
    <div class="rv-demo">
      <div class="rv-form-field">
        <Label for="rv-label-email" class="rv-label">
          工作邮箱
        </Label>
        <input
          id="rv-label-email"
          class="rv-input"
          type="email"
          placeholder="name@example.com"
        />
      </div>
      <p class="rv-muted">点击标签会聚焦到 for 关联的输入框。</p>
    </div>
  )
}
