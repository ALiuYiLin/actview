import { Input, Label } from '@actview/shadcn'
import './basic.scoped.css'

export default function InputBasic() {
  return (
    <div class="sd-docs-demo">
      <div class="sd-docs-demo-field">
        <Label for="sd-demo-email">邮箱</Label>
        <Input id="sd-demo-email" type="email" placeholder="name@example.com" />
      </div>
      <div class="sd-docs-demo-field">
        <Label for="sd-demo-disabled">禁用状态</Label>
        <Input id="sd-demo-disabled" placeholder="不可编辑" disabled />
      </div>
    </div>
  )
}
