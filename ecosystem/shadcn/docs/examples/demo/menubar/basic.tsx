import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function MenubarBasic() {
  return (
    <Menubar>
      <MenubarMenu value="file">
        <MenubarTrigger>文件</MenubarTrigger>
        <MenubarPortal>
          <MenubarContent>
            <MenubarItem>
              新建
              <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              打开
              <MenubarShortcut>⌘O</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>保存</MenubarItem>
          </MenubarContent>
        </MenubarPortal>
      </MenubarMenu>
      <MenubarMenu value="edit">
        <MenubarTrigger>编辑</MenubarTrigger>
        <MenubarPortal>
          <MenubarContent>
            <MenubarItem>
              撤销
              <MenubarShortcut>⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              重做
              <MenubarShortcut>⇧⌘Z</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarPortal>
      </MenubarMenu>
      <MenubarMenu value="view">
        <MenubarTrigger>视图</MenubarTrigger>
        <MenubarPortal>
          <MenubarContent>
            <MenubarItem>全屏</MenubarItem>
            <MenubarItem>显示侧边栏</MenubarItem>
          </MenubarContent>
        </MenubarPortal>
      </MenubarMenu>
    </Menubar>
  )
}
