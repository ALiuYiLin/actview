import { Check, ChevronDown, X } from '@actview/lucide'
import {
  Combobox,
  ComboboxAnchor,
  ComboboxArrow,
  ComboboxCancel,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxTrigger,
  ComboboxViewport,
} from '@actview/shadcn'
import './basic.scoped.css'

const fruits = ['Apple', 'Banana', 'Cherry', 'Grape', 'Orange']

export default function ComboboxBasic() {
  return (
    <div class="sd-docs-command">
      <Combobox>
        <ComboboxAnchor>
          <ComboboxInput placeholder="搜索水果" />
          <ComboboxTrigger>
            <ChevronDown />
          </ComboboxTrigger>
          <ComboboxCancel>
            <X />
          </ComboboxCancel>
        </ComboboxAnchor>
        <ComboboxPortal>
          <ComboboxContent>
            <ComboboxViewport>
              <ComboboxEmpty>没有找到匹配的水果</ComboboxEmpty>
              <ComboboxGroup>
                <ComboboxLabel>水果</ComboboxLabel>
                {fruits.map((fruit) => (
                  <ComboboxItem key={fruit} value={fruit} textValue={fruit}>
                    <ComboboxItemIndicator>
                      <Check />
                    </ComboboxItemIndicator>
                    {fruit}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            </ComboboxViewport>
          </ComboboxContent>
          <ComboboxArrow />
        </ComboboxPortal>
      </Combobox>
    </div>
  )
}
