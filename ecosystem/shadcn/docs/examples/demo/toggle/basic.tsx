import { Bold, Italic, Underline } from '@actview/lucide'
import { Toggle } from '@actview/shadcn'
import './basic.scoped.css'

export default function ToggleBasic() {
  return (
    <div class="sd-docs-demo-row">
      <Toggle aria-label="加粗">
        <Bold />
        加粗
      </Toggle>
      <Toggle variant="outline" aria-label="斜体">
        <Italic />
        斜体
      </Toggle>
      <Toggle variant="outline" size="sm" aria-label="下划线">
        <Underline />
      </Toggle>
    </div>
  )
}
