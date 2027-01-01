import {
  PinInput,
  PinInputGroup,
  PinInputSeparator,
  PinInputSlot,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function PinInputBasic() {
  return (
    <div class="sd-docs-demo">
      <PinInput placeholder="*">
        <PinInputGroup>
          <PinInputSlot index={0} />
          <PinInputSlot index={1} />
          <PinInputSlot index={2} />
          <PinInputSeparator />
          <PinInputSlot index={3} />
          <PinInputSlot index={4} />
          <PinInputSlot index={5} />
        </PinInputGroup>
      </PinInput>
      <p class="sd-docs-demo-muted">输入 6 位验证码，分隔符仅用于分组显示。</p>
    </div>
  )
}
