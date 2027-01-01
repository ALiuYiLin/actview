import './basic.scoped.css'
import { ref } from 'actview'
import { PinInputInput, PinInputRoot } from '@actview/reka-ui/pin-input'

export default function PinInputBasic() {
  const value = ref<string[]>(['', '', '', ''])

  return (
    <div class="rv-demo">
      <PinInputRoot
        class="rv-pin-root"
        otp
        modelValue={value.value}
        onUpdateModelValue={(next) => {
          value.value = next ?? []
        }}
      >
        {[0, 1, 2, 3].map((index) => (
          <PinInputInput
            key={index}
            index={index}
            class="rv-pin-input"
          />
        ))}
      </PinInputRoot>
      <p class="rv-muted">
        当前输入：
        <code class="rv-code">
          {value.value.filter(Boolean).join('') || '（空）'}
        </code>
      </p>
    </div>
  )
}
