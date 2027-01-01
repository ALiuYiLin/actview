import { ArrowRight, X } from '@actview/lucide'
import { Button } from '@actview/shadcn'
import './basic.scoped.css'

export default function ButtonBasic() {
  return (
    <div class="sd-doc-button-demo">
      <div class="sd-doc-button-row">
        <Button>保存更改</Button>
        <Button variant="secondary">预览</Button>
        <Button variant="outline">取消</Button>
        <Button variant="ghost">稍后再说</Button>
        <Button variant="destructive">删除项目</Button>
        <Button variant="link">
          查看详情
          <ArrowRight />
        </Button>
      </div>
      <div class="sd-doc-button-row">
        <Button size="sm">小号</Button>
        <Button>默认</Button>
        <Button size="lg">大号</Button>
        <Button size="icon" variant="outline" aria-label="关闭">
          <X />
        </Button>
        <Button disabled>不可用</Button>
      </div>
    </div>
  )
}
