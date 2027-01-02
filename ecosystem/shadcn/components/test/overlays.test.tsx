import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  Combobox,
  ComboboxAnchor,
  ComboboxCancel,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxTrigger,
  ComboboxViewport,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardPortal,
  HoverCardTrigger,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverPortal,
  PopoverTitle,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectTrigger,
  SelectValue,
  SelectViewport,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipTrigger,
} from '@actview/shadcn'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

describe('dialog-like overlays', () => {
  it('AlertDialog opens, wires roles and slots, and closes from Cancel', async () => {
    const user = userEvent.setup()
    function Example() {
      const open = ref(false)
      return (
        <div>
          <button
            data-testid="open"
            onClick={() => {
              open.value = true
            }}
          >
            删除
          </button>
          <AlertDialog
            open={open.value}
            onOpenChange={(next: boolean) => {
              open.value = next
            }}
          >
            <AlertDialogPortal>
              <AlertDialogOverlay />
              <AlertDialogContent class="custom-alert-dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle>删除项目？</AlertDialogTitle>
                  <AlertDialogDescription>
                    此操作无法撤销。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>取消</AlertDialogCancel>
                  <AlertDialogAction>删除</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialogPortal>
          </AlertDialog>
        </div>
      )
    }

    mountView(() => <Example />)
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="open"]')!,
    )
    await flush()
    const content = document.querySelector<HTMLElement>(
      '.sd-alert-dialog-content',
    )!
    expect(content.getAttribute('role')).toBe('alertdialog')
    expect(content.getAttribute('data-slot')).toBe('alert-dialog-content')
    expect(content.classList.contains('custom-alert-dialog')).toBe(true)
    expect(
      document
        .querySelector('.sd-alert-dialog-overlay')!
        .getAttribute('data-slot'),
    ).toBe('alert-dialog-overlay')
    expect(
      document
        .querySelector('.sd-alert-dialog-header')!
        .getAttribute('data-slot'),
    ).toBe('alert-dialog-header')
    expect(
      document
        .querySelector('.sd-alert-dialog-footer')!
        .getAttribute('data-slot'),
    ).toBe('alert-dialog-footer')
    expect(
      document
        .querySelector('.sd-alert-dialog-title')!
        .getAttribute('data-slot'),
    ).toBe('alert-dialog-title')
    expect(
      document.querySelector('.sd-alert-dialog-description')!.textContent,
    ).toBe('此操作无法撤销。')
    expect(
      document
        .querySelector('.sd-alert-dialog-action')!
        .getAttribute('data-slot'),
    ).toBe('alert-dialog-action')
    expect(
      document
        .querySelector('.sd-alert-dialog-cancel')!
        .getAttribute('data-slot'),
    ).toBe('alert-dialog-cancel')

    await user.click(
      document.querySelector<HTMLElement>('.sd-alert-dialog-cancel')!,
    )
    await flush()
    await flush()
    expect(document.querySelector('[role="alertdialog"]')).toBeNull()
  })

  it('Sheet supports sides, header/footer slots and closing', async () => {
    const user = userEvent.setup()
    function Example() {
      const open = ref(false)
      return (
        <div>
          <button
            data-testid="open"
            onClick={() => {
              open.value = true
            }}
          >
            打开面板
          </button>
          <Sheet
            open={open.value}
            onOpenChange={(next: boolean) => {
              open.value = next
            }}
          >
            <SheetPortal>
              <SheetOverlay />
              <SheetContent side="left" class="custom-sheet">
                <SheetHeader>
                  <SheetTitle>编辑资料</SheetTitle>
                  <SheetDescription>修改后立即生效。</SheetDescription>
                </SheetHeader>
                <SheetFooter>
                  <SheetClose>关闭</SheetClose>
                </SheetFooter>
              </SheetContent>
            </SheetPortal>
          </Sheet>
        </div>
      )
    }

    mountView(() => <Example />)
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="open"]')!,
    )
    await flush()
    const content = document.querySelector<HTMLElement>('.sd-sheet-content')!
    expect(content.getAttribute('data-side')).toBe('left')
    expect(content.getAttribute('data-slot')).toBe('sheet-content')
    expect(content.getAttribute('role')).toBe('dialog')
    expect(content.classList.contains('custom-sheet')).toBe(true)
    expect(
      document.querySelector('.sd-sheet-overlay')!.getAttribute('data-slot'),
    ).toBe('sheet-overlay')
    expect(
      document.querySelector('.sd-sheet-header')!.getAttribute('data-slot'),
    ).toBe('sheet-header')
    expect(document.querySelector('.sd-sheet-title')!.textContent).toBe(
      '编辑资料',
    )
    expect(document.querySelector('.sd-sheet-description')!.textContent).toBe(
      '修改后立即生效。',
    )
    expect(
      document.querySelector('.sd-sheet-close')!.getAttribute('data-slot'),
    ).toBe('sheet-close')

    await user.click(document.querySelector<HTMLElement>('.sd-sheet-close')!)
    await flush()
    await flush()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })
})

describe('popover-like overlays', () => {
  it('Popover opens from trigger, renders slots and closes with Escape', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Popover>
        <PopoverTrigger class="custom-trigger">打开</PopoverTrigger>
        <PopoverPortal>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>面板标题</PopoverTitle>
              <PopoverDescription>面板说明</PopoverDescription>
            </PopoverHeader>
            <PopoverClose>关闭</PopoverClose>
          </PopoverContent>
        </PopoverPortal>
      </Popover>
    ))
    const trigger = host.querySelector<HTMLElement>('.sd-popover-trigger')!
    expect(trigger.classList.contains('custom-trigger')).toBe(true)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')

    await user.click(trigger)
    await flush()
    const content = document.querySelector<HTMLElement>('.sd-popover-content')!
    expect(content.getAttribute('data-slot')).toBe('popover-content')
    expect(content.getAttribute('role')).toBe('dialog')
    expect(
      document.querySelector('.sd-popover-header')!.getAttribute('data-slot'),
    ).toBe('popover-header')
    expect(document.querySelector('.sd-popover-title')!.textContent).toBe(
      '面板标题',
    )
    expect(document.querySelector('.sd-popover-description')!.textContent).toBe(
      '面板说明',
    )
    expect(
      document.querySelector('.sd-popover-close')!.getAttribute('data-slot'),
    ).toBe('popover-close')

    await user.keyboard('{Escape}')
    await flush()
    expect(document.querySelector('.sd-popover-content')).toBeNull()
  })

  it('Tooltip opens on focus, exposes slots and closes on blur', async () => {
    const { host } = mountView(() => (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger>帮助</TooltipTrigger>
          <TooltipPortal>
            <TooltipContent>提示内容</TooltipContent>
          </TooltipPortal>
        </Tooltip>
      </TooltipProvider>
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>('.sd-tooltip-trigger')!
    trigger.focus()
    await flush()
    const content = document.querySelector<HTMLElement>('.sd-tooltip-content')!
    expect(content.getAttribute('data-slot')).toBe('tooltip-content')
    expect(content.getAttribute('role')).toBe('tooltip')
    expect(content.textContent).toContain('提示内容')
    expect(trigger.getAttribute('aria-describedby')).toBe(content.id)

    trigger.blur()
    await flush()
    expect(document.querySelector('.sd-tooltip-content')).toBeNull()
  })

  it('HoverCard opens after hover delay with slot hooks', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <HoverCard openDelay={0} closeDelay={0}>
        <HoverCardTrigger href="#profile">Ada</HoverCardTrigger>
        <HoverCardPortal>
          <HoverCardContent>AdaLovelace</HoverCardContent>
        </HoverCardPortal>
      </HoverCard>
    ))
    const trigger = host.querySelector<HTMLElement>('.sd-hover-card-trigger')!
    expect(trigger.getAttribute('data-slot')).toBe('hover-card-trigger')
    await user.hover(trigger)
    await flush()
    await flush()
    await wait(10)
    await flush()
    const content = document.querySelector<HTMLElement>(
      '.sd-hover-card-content',
    )!
    expect(content.getAttribute('data-slot')).toBe('hover-card-content')
    expect(content.textContent).toBe('AdaLovelace')
  })
})

describe('menus', () => {
  it('DropdownMenu opens, exposes slots, reports selection and closes', async () => {
    const user = userEvent.setup()
    const selected = vi.fn()
    const { host } = mountView(() => (
      <DropdownMenu>
        <DropdownMenuTrigger>打开菜单</DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent>
            <DropdownMenuLabel>操作</DropdownMenuLabel>
            <DropdownMenuItem onSelect={selected}>复制</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenu>
    ))
    const trigger = host.querySelector<HTMLElement>(
      '.sd-dropdown-menu-trigger',
    )!
    await user.click(trigger)
    await flush()
    const content = document.querySelector<HTMLElement>(
      '.sd-dropdown-menu-content',
    )!
    expect(content.getAttribute('data-slot')).toBe('dropdown-menu-content')
    expect(document.querySelector('.sd-dropdown-menu-label')!.textContent).toBe(
      '操作',
    )
    expect(
      document
        .querySelector('.sd-dropdown-menu-separator')!
        .getAttribute('data-slot'),
    ).toBe('dropdown-menu-separator')
    expect(
      document.querySelector('.sd-dropdown-menu-shortcut')!.textContent,
    ).toBe('⌘K')
    const item = document.querySelector<HTMLElement>('.sd-dropdown-menu-item')!
    expect(item.getAttribute('data-slot')).toBe('dropdown-menu-item')
    await user.click(item)
    await flush()
    expect(selected).toHaveBeenCalled()
    expect(document.querySelector('.sd-dropdown-menu-content')).toBeNull()
  })

  it('ContextMenu opens on right click', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <ContextMenu>
        <ContextMenuTrigger>右键区域</ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuContent>
            <ContextMenuItem>刷新</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenuPortal>
      </ContextMenu>
    ))
    const trigger = host.querySelector<HTMLElement>('.sd-context-menu-trigger')!
    await user.pointer({ keys: '[MouseRight]', target: trigger })
    await flush()
    const content = document.querySelector<HTMLElement>(
      '.sd-context-menu-content',
    )!
    expect(content.getAttribute('data-slot')).toBe('context-menu-content')
    expect(
      document
        .querySelector('.sd-context-menu-item')!
        .getAttribute('data-slot'),
    ).toBe('context-menu-item')
  })

  it('Menubar opens menu content and keeps its root slots', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Menubar>
        <MenubarMenu value="file">
          <MenubarTrigger>文件</MenubarTrigger>
          <MenubarPortal>
            <MenubarContent>
              <MenubarItem>新建</MenubarItem>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
      </Menubar>
    ))
    const root = host.querySelector('.sd-menubar')!
    expect(root.getAttribute('data-slot')).toBe('menubar')
    const trigger = host.querySelector<HTMLElement>('.sd-menubar-trigger')!
    await user.click(trigger)
    await flush()
    expect(
      document.querySelector('.sd-menubar-content')!.getAttribute('data-slot'),
    ).toBe('menubar-content')
    expect(
      document.querySelector('.sd-menubar-item')!.getAttribute('data-slot'),
    ).toBe('menubar-item')
  })
})

describe('selection and command components', () => {
  it('Select opens, renders options and selects an item', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Select defaultValue="apple">
        <SelectTrigger aria-label="水果">
          <SelectValue placeholder="选择水果" />
          <SelectIcon>▾</SelectIcon>
        </SelectTrigger>
        <SelectPortal>
          <SelectContent position="popper">
            <SelectViewport>
              <SelectGroup>
                <SelectLabel>水果</SelectLabel>
                <SelectItem value="apple">
                  <SelectItemText>Apple</SelectItemText>
                  <SelectItemIndicator>✓</SelectItemIndicator>
                </SelectItem>
                <SelectItem value="banana">
                  <SelectItemText>Banana</SelectItemText>
                  <SelectItemIndicator>✓</SelectItemIndicator>
                </SelectItem>
              </SelectGroup>
            </SelectViewport>
          </SelectContent>
        </SelectPortal>
      </Select>
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>('.sd-select-trigger')!
    expect(trigger.getAttribute('data-slot')).toBe('select-trigger')
    expect(
      host.querySelector('.sd-select-icon')!.getAttribute('data-slot'),
    ).toBe('select-icon')

    await user.click(trigger)
    await flush()
    const content = document.querySelector<HTMLElement>('.sd-select-content')!
    expect(content.getAttribute('data-slot')).toBe('select-content')
    expect(
      document.querySelector('.sd-select-viewport')!.getAttribute('data-slot'),
    ).toBe('select-viewport')
    expect(document.querySelector('.sd-select-label')!.textContent).toBe('水果')
    const items = document.querySelectorAll<HTMLElement>('.sd-select-item')
    expect(items).toHaveLength(2)
    expect(items[0].getAttribute('data-slot')).toBe('select-item')

    await user.click(items[1])
    await flush()
    expect(trigger.textContent).toContain('Banana')
  })

  it('Combobox filters on input and selects with a click', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Combobox>
        <ComboboxAnchor>
          <ComboboxInput placeholder="搜索水果" />
          <ComboboxTrigger>▾</ComboboxTrigger>
          <ComboboxCancel>×</ComboboxCancel>
        </ComboboxAnchor>
        <ComboboxPortal>
          <ComboboxContent>
            <ComboboxViewport>
              <ComboboxEmpty>无结果</ComboboxEmpty>
              <ComboboxGroup>
                <ComboboxLabel>水果</ComboboxLabel>
                {['Apple', 'Banana', 'Cherry'].map((fruit) => (
                  <ComboboxItem key={fruit} value={fruit} textValue={fruit}>
                    <ComboboxItemIndicator>✓</ComboboxItemIndicator>
                    {fruit}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            </ComboboxViewport>
          </ComboboxContent>
        </ComboboxPortal>
      </Combobox>
    ))
    await flush()
    const input = host.querySelector<HTMLInputElement>('.sd-combobox-input')!
    expect(
      host.querySelector('.sd-combobox-anchor')!.getAttribute('data-slot'),
    ).toBe('combobox-anchor')
    expect(
      host.querySelector('.sd-combobox-trigger')!.getAttribute('data-slot'),
    ).toBe('combobox-trigger')
    expect(
      host.querySelector('.sd-combobox-cancel')!.getAttribute('data-slot'),
    ).toBe('combobox-cancel')

    await user.type(input, 'a')
    await flush()
    await flush()
    const content = document.querySelector<HTMLElement>('.sd-combobox-content')!
    expect(content.getAttribute('data-slot')).toBe('combobox-content')
    expect(
      document
        .querySelector('.sd-combobox-viewport')!
        .getAttribute('data-slot'),
    ).toBe('combobox-viewport')
    expect(document.querySelector('.sd-combobox-label')!.textContent).toBe(
      '水果',
    )
    const items = Array.from(
      document.querySelectorAll<HTMLElement>('.sd-combobox-item'),
    )
    expect(items.map((item) => item.textContent?.trim())).toEqual([
      'Apple',
      'Banana',
    ])
    expect(items[0].getAttribute('data-slot')).toBe('combobox-item')

    await user.clear(input)
    await user.type(input, 'zzz')
    await flush()
    expect(document.querySelector('.sd-combobox-empty')!.textContent).toBe(
      '无结果',
    )
    expect(
      document.querySelector('.sd-combobox-empty')!.getAttribute('data-slot'),
    ).toBe('combobox-empty')

    await user.clear(input)
    await user.type(input, 'Banana')
    await flush()
    await flush()
    const filtered = Array.from(
      document.querySelectorAll<HTMLElement>('.sd-combobox-item'),
    )
    await user.click(filtered[0])
    await flush()
    expect(input.value).toBe('Banana')
  })

  it('Command filters values with keywords and renders group, separator and shortcut slots', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Command>
        <CommandInput placeholder="搜索命令" />
        <CommandList>
          <CommandEmpty>没有匹配的命令</CommandEmpty>
          <CommandGroup>
            <CommandGroupLabel>操作</CommandGroupLabel>
            <CommandItem value="open" keywords="打开文件">
              打开
            </CommandItem>
            <CommandItem value="save" keywords="保存文件">
              保存
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandShortcut>⌘K</CommandShortcut>
        </CommandList>
      </Command>
    ))
    await flush()
    expect(host.querySelector('.sd-command')!.getAttribute('data-slot')).toBe(
      'command',
    )
    expect(
      host
        .querySelector('.sd-command-input-wrapper')!
        .getAttribute('data-slot'),
    ).toBe('command-input-wrapper')
    const input = host.querySelector<HTMLInputElement>('.sd-command-input')!
    expect(input.getAttribute('data-slot')).toBe('command-input')
    expect(
      host.querySelector('.sd-command-list')!.getAttribute('data-slot'),
    ).toBe('command-list')
    expect(
      host.querySelector('.sd-command-group')!.getAttribute('data-slot'),
    ).toBe('command-group')
    expect(host.querySelector('.sd-command-group-label')!.textContent).toBe(
      '操作',
    )
    expect(
      host.querySelector('.sd-command-separator')!.getAttribute('data-slot'),
    ).toBe('command-separator')
    expect(
      host.querySelector('.sd-command-shortcut')!.getAttribute('data-slot'),
    ).toBe('command-shortcut')
    expect(host.querySelectorAll('.sd-command-item')).toHaveLength(2)
    expect(host.querySelector('.sd-command-empty')).toBeNull()

    await user.type(input, 'save')
    await flush()
    const visible = Array.from(
      host.querySelectorAll<HTMLElement>('.sd-command-item'),
    )
    expect(visible).toHaveLength(1)
    expect(visible[0].textContent).toBe('保存')

    await user.clear(input)
    await user.type(input, '不存在的关键词')
    await flush()
    expect(host.querySelectorAll('.sd-command-item')).toHaveLength(0)
    expect(host.querySelector('.sd-command-empty')!.textContent).toBe(
      '没有匹配的命令',
    )
  })

  it('CommandDialog renders command content inside a dialog with visually hidden title', async () => {
    const { host } = mountView(() => (
      <CommandDialog open title="命令面板" description="搜索命令">
        <CommandInput placeholder="搜索" />
        <CommandList />
      </CommandDialog>
    ))
    await flush()
    const content = document.querySelector<HTMLElement>(
      '.sd-command-dialog-content',
    )!
    expect(content).not.toBeNull()
    expect(content.getAttribute('data-slot')).toBe('command-dialog-content')
    expect(
      content.querySelector('.sd-command')!.getAttribute('data-slot'),
    ).toBe('command')
    expect(content.getAttribute('aria-labelledby')).toBeTruthy()
    expect(
      document
        .querySelector('.sd-command-dialog-overlay')!
        .getAttribute('data-slot'),
    ).toBe('command-dialog-overlay')
    expect(host).toBeTruthy()
  })
})
