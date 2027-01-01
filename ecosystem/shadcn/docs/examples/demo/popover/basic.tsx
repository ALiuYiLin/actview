import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverPortal,
  PopoverTitle,
  PopoverTrigger,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function PopoverBasic() {
  return (
    <Popover>
      <PopoverTrigger>打开分享面板</PopoverTrigger>
      <PopoverPortal>
        <PopoverContent side="bottom" align="start">
          <PopoverHeader>
            <PopoverTitle>分享链接</PopoverTitle>
            <PopoverDescription>
              任何拿到链接的人都可以以只读方式查看这个项目。
            </PopoverDescription>
          </PopoverHeader>
          <PopoverClose>完成</PopoverClose>
        </PopoverContent>
      </PopoverPortal>
    </Popover>
  )
}
