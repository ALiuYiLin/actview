import './basic.scoped.css'
import {
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarSeparator,
  MenubarTrigger,
} from '@actview/reka-ui/menubar'

export default function MenubarBasic() {
  return (
    <div class="rv-demo">
      <MenubarRoot class="rv-menubar">
        <MenubarMenu value="file">
          <MenubarTrigger class="rv-menubar-trigger">文件</MenubarTrigger>
          <MenubarPortal>
            <MenubarContent class="rv-menubar-content">
              <MenubarItem class="rv-menubar-item">新建</MenubarItem>
              <MenubarItem class="rv-menubar-item">打开</MenubarItem>
              <MenubarSeparator class="rv-menubar-separator" />
              <MenubarItem class="rv-menubar-item" disabled>
                导出
              </MenubarItem>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
        <MenubarMenu value="edit">
          <MenubarTrigger class="rv-menubar-trigger">编辑</MenubarTrigger>
          <MenubarPortal>
            <MenubarContent class="rv-menubar-content">
              <MenubarItem class="rv-menubar-item">撤销</MenubarItem>
              <MenubarItem class="rv-menubar-item">重做</MenubarItem>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
        <MenubarMenu value="view">
          <MenubarTrigger class="rv-menubar-trigger">视图</MenubarTrigger>
          <MenubarPortal>
            <MenubarContent class="rv-menubar-content">
              <MenubarItem class="rv-menubar-item">全屏</MenubarItem>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
      </MenubarRoot>
    </div>
  )
}
