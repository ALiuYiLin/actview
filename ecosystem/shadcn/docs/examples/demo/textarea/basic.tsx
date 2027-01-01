import { Label, Textarea } from '@actview/shadcn'
import './basic.scoped.css'

export default function TextareaBasic() {
  return (
    <div class="sd-docs-demo">
      <div class="sd-docs-demo-field">
        <Label for="sd-demo-message">留言</Label>
        <Textarea
          id="sd-demo-message"
          placeholder="告诉我们需要改进的地方…"
          rows={4}
        />
      </div>
      <Textarea placeholder="禁用状态" disabled />
    </div>
  )
}
