import { ChevronDown } from '@actview/lucide'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function AccordionBasic() {
  return (
    <div class="sd-docs-demo">
      <Accordion type="single" collapsible defaultValue="shipping">
        <AccordionItem value="shipping">
          <AccordionTrigger>
            配送需要多久？
            <ChevronDown />
          </AccordionTrigger>
          <AccordionContent>
            订单确认后会在 1 到 3 个工作日内发出，节假日顺延。
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>
            可以退换货吗？
            <ChevronDown />
          </AccordionTrigger>
          <AccordionContent>
            收货后 7 天内可以申请退换，商品需要保持完整包装。
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="invoice">
          <AccordionTrigger>
            如何开具发票？
            <ChevronDown />
          </AccordionTrigger>
          <AccordionContent>
            在订单完成页面填写抬头与税号，电子发票会发送到邮箱。
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
