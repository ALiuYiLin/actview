import './basic.scoped.css'
import { ref } from 'actview'
import {
  FieldControl,
  FieldError,
  FieldLabel,
  FieldRoot,
} from '@actview/reka-ui/field'
import { FormRoot } from '@actview/reka-ui/form'

export default function FormBasic() {
  const submitted = ref('')

  return (
    <div class="rv-demo">
      <FormRoot
        class="rv-form"
        onFormSubmit={(values) => {
          submitted.value = JSON.stringify(values)
        }}
      >
        <FieldRoot name="name" required>
          <FieldLabel class="rv-form-label">姓名</FieldLabel>
          <FieldControl
            class="rv-input"
            placeholder="Ada Lovelace"
          />
          <FieldError class="rv-form-error" match="valueMissing">
            请填写姓名
          </FieldError>
        </FieldRoot>
        <FieldRoot name="email" required>
          <FieldLabel class="rv-form-label">邮箱</FieldLabel>
          <FieldControl
            class="rv-input"
            type="email"
            placeholder="ada@example.test"
          />
          <FieldError class="rv-form-error" match="valueMissing">
            请填写邮箱
          </FieldError>
        </FieldRoot>
        <div class="rv-form-actions">
          <button class="rv-button rv-button-primary" type="submit">
            提交
          </button>
        </div>
      </FormRoot>
      <p class="rv-muted">
        提交结果：
        <code class="rv-code">{submitted.value || '（尚未提交）'}</code>
      </p>
    </div>
  )
}
