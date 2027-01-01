import { Input, Label } from '@actview/shadcn'
import './basic.scoped.css'

export default function LabelBasic() {
  return (
    <div class="sd-docs-demo">
      <div class="sd-docs-demo-field">
        <Label for="sd-demo-label-name">显示名称</Label>
        <Input id="sd-demo-label-name" placeholder="Ada Lovelace" />
      </div>
      <div class="sd-docs-demo-row">
        <input id="sd-demo-label-native" type="checkbox" />
        <Label for="sd-demo-label-native">接受服务条款</Label>
      </div>
    </div>
  )
}
