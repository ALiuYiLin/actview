import { Tabs, TabsContent, TabsList, TabsTrigger } from '@actview/shadcn'
import './basic.scoped.css'

export default function TabsBasic() {
  return (
    <div class="sd-docs-command">
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="activity">活动</TabsTrigger>
          <TabsTrigger value="settings">设置</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <p class="sd-docs-demo-muted">
            查看项目的基本信息、成员数量和最近的更新记录。
          </p>
        </TabsContent>
        <TabsContent value="activity">
          <p class="sd-docs-demo-muted">
            这里会列出最近 30 天内的提交、评论和发布事件。
          </p>
        </TabsContent>
        <TabsContent value="settings">
          <p class="sd-docs-demo-muted">
            配置通知、权限和默认的组件样式预设。
          </p>
        </TabsContent>
      </Tabs>
    </div>
  )
}
