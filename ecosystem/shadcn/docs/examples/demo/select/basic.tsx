import { Check, ChevronDown } from '@actview/lucide'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function SelectBasic() {
  return (
    <div class="sd-docs-command">
      <Select defaultValue="apple">
        <SelectTrigger aria-label="选择水果">
          <SelectValue placeholder="选择水果" />
          <SelectIcon>
            <ChevronDown />
          </SelectIcon>
        </SelectTrigger>
        <SelectPortal>
          <SelectContent position="popper">
            <SelectViewport>
              <SelectGroup>
                <SelectLabel>水果</SelectLabel>
                <SelectItem value="apple">
                  <SelectItemIndicator>
                    <Check />
                  </SelectItemIndicator>
                  <SelectItemText>Apple</SelectItemText>
                </SelectItem>
                <SelectItem value="banana">
                  <SelectItemIndicator>
                    <Check />
                  </SelectItemIndicator>
                  <SelectItemText>Banana</SelectItemText>
                </SelectItem>
                <SelectItem value="cherry">
                  <SelectItemIndicator>
                    <Check />
                  </SelectItemIndicator>
                  <SelectItemText>Cherry</SelectItemText>
                </SelectItem>
              </SelectGroup>
            </SelectViewport>
          </SelectContent>
        </SelectPortal>
      </Select>
    </div>
  )
}
