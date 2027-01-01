import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function CommandBasic() {
  return (
    <div class="sd-docs-command">
      <Command>
        <CommandInput placeholder="输入命令或搜索…" />
        <CommandList>
          <CommandEmpty>没有匹配的命令</CommandEmpty>
          <CommandGroup>
            <CommandGroupLabel>建议</CommandGroupLabel>
            <CommandItem value="calendar" keywords="日历 schedule">
              打开日历
              <CommandShortcut>⌘ K</CommandShortcut>
            </CommandItem>
            <CommandItem value="settings" keywords="设置 preferences">
              打开设置
              <CommandShortcut>⌘ ,</CommandShortcut>
            </CommandItem>
            <CommandItem value="profile" keywords="个人资料 account">
              查看个人资料
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup>
            <CommandGroupLabel>主题</CommandGroupLabel>
            <CommandItem value="light" keywords="主题 浅色">
              浅色主题
            </CommandItem>
            <CommandItem value="dark" keywords="主题 深色">
              深色主题
            </CommandItem>
            <CommandItem value="system" keywords="主题 跟随系统">
              跟随系统
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  )
}
