import './indicator.scoped.css'
import {
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'

export default function TabsIndicatorBasic() {
  return (
    <div class="rv-demo">
      <TabsRoot defaultValue="overview">
        <TabsList class="rv-indicator-list" aria-label="项目详情">
          <TabsTrigger class="rv-indicator-trigger" value="overview">
            概览
          </TabsTrigger>
          <TabsTrigger class="rv-indicator-trigger" value="activity">
            活动记录
          </TabsTrigger>
          <TabsTrigger class="rv-indicator-trigger" value="members">
            成员
          </TabsTrigger>
          <TabsIndicator class="rv-tabs-indicator" />
        </TabsList>
        <TabsContent class="rv-indicator-content" value="overview">
          <p>项目公开信息、默认分支和可见性设置。</p>
        </TabsContent>
        <TabsContent class="rv-indicator-content" value="activity">
          <p>最近提交、评论和合并请求的时间线。</p>
        </TabsContent>
        <TabsContent class="rv-indicator-content" value="members">
          <p>维护者、贡献者及各自的访问权限。</p>
        </TabsContent>
      </TabsRoot>
      <p class="rv-muted">
        指示条位置由组件测得的
        <code class="rv-code">--reka-tabs-indicator-*</code> 变量驱动。
      </p>
    </div>
  )
}
