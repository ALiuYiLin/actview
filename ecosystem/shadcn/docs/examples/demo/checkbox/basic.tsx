import { Check } from '@actview/lucide'
import { Checkbox, CheckboxIndicator } from '@actview/shadcn'
import './basic.scoped.css'

export default function CheckboxBasic() {
  return (
    <div class="sd-docs-demo">
      <label class="sd-docs-demo-row">
        <Checkbox aria-label="接收更新" defaultValue={true}>
          <CheckboxIndicator>
            <Check />
          </CheckboxIndicator>
        </Checkbox>
        <span>接收版本更新通知</span>
      </label>
      <label class="sd-docs-demo-row">
        <Checkbox aria-label="接收营销邮件">
          <CheckboxIndicator>
            <Check />
          </CheckboxIndicator>
        </Checkbox>
        <span>接收营销邮件</span>
      </label>
    </div>
  )
}
