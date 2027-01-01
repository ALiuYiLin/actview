import './basic.scoped.css'
import { ref } from 'actview'
import { SwitchRoot, SwitchThumb } from '@actview/reka-ui/switch'

export default function SwitchDemo() {
  const enabled = ref(false)

  return (
    <div class="rv-demo">
      <div class="rv-switch-row">
        <SwitchRoot
          aria-label="启用邮件通知"
          class="rv-switch"
          modelValue={enabled.value}
          onUpdateModelValue={(next) => {
            enabled.value = next === true
          }}
        >
          <SwitchThumb class="rv-switch-thumb" />
        </SwitchRoot>
        <span class="rv-switch-label">
          邮件通知：{enabled.value ? '已开启' : '已关闭'}
        </span>
      </div>
    </div>
  )
}
