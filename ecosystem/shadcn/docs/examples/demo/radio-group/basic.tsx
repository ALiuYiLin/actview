import {
  RadioGroup,
  RadioGroupIndicator,
  RadioGroupItem,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function RadioGroupBasic() {
  return (
    <RadioGroup defaultValue="comfortable">
      <label class="sd-docs-demo-row">
        <RadioGroupItem value="default" aria-label="默认">
          <RadioGroupIndicator />
        </RadioGroupItem>
        <span>默认间距</span>
      </label>
      <label class="sd-docs-demo-row">
        <RadioGroupItem value="comfortable" aria-label="舒适">
          <RadioGroupIndicator />
        </RadioGroupItem>
        <span>舒适间距</span>
      </label>
      <label class="sd-docs-demo-row">
        <RadioGroupItem value="compact" aria-label="紧凑">
          <RadioGroupIndicator />
        </RadioGroupItem>
        <span>紧凑间距</span>
      </label>
    </RadioGroup>
  )
}
