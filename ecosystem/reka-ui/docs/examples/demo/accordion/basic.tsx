import './basic.scoped.css'
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from '@actview/reka-ui/accordion'

export default function AccordionBasic() {
  return (
    <div class="rv-demo">
      <AccordionRoot
        type="single"
        collapsible
        defaultValue="shipping"
        orientation="vertical"
        class="rv-accordion"
      >
        <AccordionItem value="shipping" class="rv-accordion-item">
          <AccordionHeader class="rv-accordion-header">
            <AccordionTrigger class="rv-accordion-trigger">
              配送方式
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent class="rv-accordion-content">
            <p>订单会在两个工作日内发出，国内配送通常需要三到五天。</p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="payment" class="rv-accordion-item">
          <AccordionHeader class="rv-accordion-header">
            <AccordionTrigger class="rv-accordion-trigger">
              支付方式
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent class="rv-accordion-content">
            <p>支持信用卡、借记卡与移动支付，付款信息由支付服务商加密处理。</p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns" class="rv-accordion-item">
          <AccordionHeader class="rv-accordion-header">
            <AccordionTrigger class="rv-accordion-trigger">
              退换货
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent class="rv-accordion-content">
            <p>签收后十四天内可以申请退换；定制商品和已拆封的耗材除外。</p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="invoice" disabled class="rv-accordion-item">
          <AccordionHeader class="rv-accordion-header">
            <AccordionTrigger class="rv-accordion-trigger">
              发票信息
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent class="rv-accordion-content">
            <p>发票内容由订单完成后自动生成。</p>
          </AccordionContent>
        </AccordionItem>
      </AccordionRoot>
      <p class="rv-muted">
        上下方向键可以在可用标题间移动；禁用的发票项会被跳过。
      </p>
    </div>
  )
}
