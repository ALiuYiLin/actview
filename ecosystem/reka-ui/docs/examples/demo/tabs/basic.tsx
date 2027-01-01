import './basic.scoped.css'
import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'

export default function TabsBasic() {
  return (
    <div class="rv-demo">
      <TabsRoot defaultValue="profile" class="rv-tabs">
        <TabsList class="rv-tabs-list" aria-label="账户设置">
          <TabsTrigger class="rv-tabs-trigger" value="profile">
            个人资料
          </TabsTrigger>
          <TabsTrigger class="rv-tabs-trigger" value="security">
            安全
          </TabsTrigger>
          <TabsTrigger class="rv-tabs-trigger" value="notifications">
            通知
          </TabsTrigger>
        </TabsList>
        <TabsContent class="rv-tabs-content" value="profile">
          <h3>个人资料</h3>
          <p>修改显示名称、头像和时区。</p>
        </TabsContent>
        <TabsContent class="rv-tabs-content" value="security">
          <h3>安全</h3>
          <p>管理密码、双重验证和已登录设备。</p>
        </TabsContent>
        <TabsContent class="rv-tabs-content" value="notifications">
          <h3>通知</h3>
          <p>选择哪些事件需要通过邮件提醒。</p>
        </TabsContent>
      </TabsRoot>
    </div>
  )
}
