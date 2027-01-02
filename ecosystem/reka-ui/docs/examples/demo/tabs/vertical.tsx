import './vertical.scoped.css'
import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'

export default function TabsVertical() {
  return (
    <div class="rv-demo">
      <TabsRoot
        defaultValue="first"
        orientation="vertical"
        activationMode="manual"
        class="rv-tabs rv-tabs-vertical"
      >
        <TabsList
          class="rv-tabs-list rv-tabs-list-vertical"
          aria-label="手动激活的纵向标签页"
        >
          <TabsTrigger class="rv-tabs-trigger" value="first">
            第一步
          </TabsTrigger>
          <TabsTrigger class="rv-tabs-trigger" value="second" disabled>
            第二步（禁用）
          </TabsTrigger>
          <TabsTrigger class="rv-tabs-trigger" value="third">
            第三步
          </TabsTrigger>
        </TabsList>
        <TabsContent class="rv-tabs-content" value="first">
          <h3>第一步</h3>
          <p>使用上下方向键移动焦点；按 Enter 或 Space 才激活当前标签页。</p>
        </TabsContent>
        <TabsContent class="rv-tabs-content" value="second">
          <h3>第二步</h3>
          <p>这个标签页被禁用，方向键会直接跳过它。</p>
        </TabsContent>
        <TabsContent class="rv-tabs-content" value="third">
          <h3>第三步</h3>
          <p>Home / End 可以跳到第一个或最后一个可用标签页。</p>
        </TabsContent>
      </TabsRoot>
    </div>
  )
}
