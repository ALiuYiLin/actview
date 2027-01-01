import './basic.scoped.css'
import {
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRoot,
} from '@actview/reka-ui/field'

export default function FieldBasic() {
  return (
    <div class="rv-demo">
      <FieldRoot class="rv-field-root" name="email" required>
        <FieldLabel class="rv-field-label">邮箱</FieldLabel>
        <FieldControl
          class="rv-input"
          type="email"
          placeholder="ada@example.test"
        />
        <FieldDescription class="rv-field-description">
          我们不会公开你的邮箱地址。
        </FieldDescription>
        <FieldError class="rv-field-error" match="valueMissing">
          请填写邮箱
        </FieldError>
      </FieldRoot>
    </div>
  )
}
