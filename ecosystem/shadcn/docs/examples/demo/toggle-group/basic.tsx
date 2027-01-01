import { Bold, Italic, Underline } from '@actview/lucide'
import { ToggleGroup, ToggleGroupItem } from '@actview/shadcn'
import './basic.scoped.css'

export default function ToggleGroupBasic() {
  return (
    <div class="sd-docs-demo">
      <ToggleGroup type="single" variant="outline" defaultValue="bold">
        <ToggleGroupItem value="bold" aria-label="加粗">
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="斜体">
          <Italic />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="下划线">
          <Underline />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
