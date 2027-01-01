import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function CardBasic() {
  return (
    <Card class="sd-docs-demo-card">
      <CardHeader>
        <CardTitle>团队订阅</CardTitle>
        <CardDescription>按月计费，可随时取消。</CardDescription>
        <CardAction>
          <Badge variant="secondary">推荐</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        最多 20 名成员，包含 50 GB 共享存储和完整的组件样式更新。
      </CardContent>
      <CardFooter>
        <Button variant="outline">查看详情</Button>
        <Button>立即升级</Button>
      </CardFooter>
    </Card>
  )
}
