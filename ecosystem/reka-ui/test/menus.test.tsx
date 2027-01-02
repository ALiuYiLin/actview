import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref, renderToString } from 'actview'
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuFilter,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@actview/reka-ui/dropdown-menu'
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuTrigger,
} from '@actview/reka-ui/context-menu'
import {
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@actview/reka-ui/menubar'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function DropdownBasic(props: {
  onUpdate?: (open: boolean) => void
  onSelect?: (event: Event) => void
  modal?: boolean
}) {
  return (
    <div>
      <button data-testid="outside">Outside</button>
      <DropdownMenuRoot onOpenChange={props.onUpdate} modal={props.modal}>
        <DropdownMenuTrigger data-testid="trigger">
          Open menu
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent data-testid="content">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem data-testid="item-1" onSelect={props.onSelect}>
                First action
              </DropdownMenuItem>
              <DropdownMenuItem data-testid="item-2" disabled>
                Disabled action
              </DropdownMenuItem>
              <DropdownMenuItem data-testid="item-3">
                Third action
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenuRoot>
    </div>
  )
}

describe('DropdownMenu', () => {
  it('opens from the trigger, wires ARIA, portals content and closes after selection', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const selected = vi.fn()
    const { host } = mountView(() => (
      <DropdownBasic onUpdate={updates} onSelect={selected} />
    ))
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!

    await user.click(trigger)
    await flush()

    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(content).not.toBeNull()
    // Portaled content is outside the component host.
    expect(host.querySelector('[data-testid="content"]')).toBeNull()
    expect(content.getAttribute('role')).toBe('menu')
    expect(content.getAttribute('aria-orientation')).toBe('vertical')
    expect(content.getAttribute('aria-labelledby')).toBe(trigger.id)
    expect(content.getAttribute('data-state')).toBe('open')
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(trigger.getAttribute('aria-controls')).toBe(content.id)
    expect(trigger.getAttribute('data-state')).toBe('open')
    expect(updates).toHaveBeenLastCalledWith(true)

    const group = content.querySelector('[role="group"]')!
    const labelId = group.getAttribute('aria-labelledby')
    expect(labelId).toBeTruthy()
    expect(content.querySelector(`[id="${labelId}"]`)?.textContent).toBe(
      'Actions',
    )
    expect(
      content
        .querySelector('[role="separator"]')
        ?.getAttribute('aria-orientation'),
    ).toBe('horizontal')

    await user.click(
      content.querySelector<HTMLElement>('[data-testid="item-1"]')!,
    )
    await flush()
    await flush()

    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    expect(updates).toHaveBeenLastCalledWith(false)
    expect(selected).toHaveBeenCalledTimes(1)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)
  })

  it('supports arrow/Home/End navigation, skips disabled items and selects with Enter', async () => {
    const user = userEvent.setup()
    const selected = vi.fn()
    const { host } = mountView(() => <DropdownBasic onSelect={selected} />)
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    trigger.focus()

    await user.keyboard('{ArrowDown}')
    await flush()

    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    const first = content.querySelector<HTMLElement>('[data-testid="item-1"]')!
    const third = content.querySelector<HTMLElement>('[data-testid="item-3"]')!
    expect(document.activeElement).toBe(first)
    expect(first.getAttribute('data-highlighted')).toBe('')

    await user.keyboard('{ArrowDown}')
    await flush()
    expect(document.activeElement).toBe(third)

    await user.keyboard('{Home}')
    await flush()
    expect(document.activeElement).toBe(first)

    await user.keyboard('{End}')
    await flush()
    expect(document.activeElement).toBe(third)

    await user.keyboard('{ArrowUp}')
    await flush()
    // The disabled item between the two enabled ones is skipped.
    expect(document.activeElement).toBe(first)

    await user.keyboard('{Enter}')
    await flush()
    await flush()
    expect(selected).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[role="menu"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)

    // Escape closes and restores focus as well.
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    await flush()
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[role="menu"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('finds items with typeahead', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <DropdownBasic />)
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    await flush()
    expect(document.activeElement).toBe(
      document.querySelector('[data-testid="item-1"]'),
    )

    await user.keyboard('t')
    await flush()
    expect(document.activeElement).toBe(
      document.querySelector('[data-testid="item-3"]'),
    )

    await user.keyboard('{Escape}')
    await flush()
  })

  it('keeps the menu open when selection is prevented and ignores disabled items', async () => {
    const user = userEvent.setup()
    const selected = vi.fn()
    const disabledSelected = vi.fn()
    const { host } = mountView(() => (
      <DropdownMenuRoot>
        <DropdownMenuTrigger data-testid="trigger">Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
          <DropdownMenuItem
            data-testid="cancel"
            onSelect={(event) => {
              selected(event)
              event.preventDefault()
            }}
          >
            Keep open
          </DropdownMenuItem>
          <DropdownMenuItem
            data-testid="disabled"
            disabled
            onSelect={disabledSelected}
          >
            Disabled
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuRoot>
    ))
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="trigger"]')!,
    )
    await flush()

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="cancel"]')!,
    )
    await flush()
    expect(selected).toHaveBeenCalledTimes(1)
    expect(selected.mock.calls[0][0].defaultPrevented).toBe(true)
    expect(document.querySelector('[role="menu"]')).not.toBeNull()

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="disabled"]')!,
    )
    await flush()
    expect(disabledSelected).not.toHaveBeenCalled()
    expect(document.querySelector('[role="menu"]')).not.toBeNull()

    await user.keyboard('{Escape}')
    await flush()
  })

  it('closes on an outside click in non-modal mode without stealing focus', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <DropdownBasic onUpdate={updates} modal={false} />
    ))
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="trigger"]')!,
    )
    await flush()
    expect(document.querySelector('[role="menu"]')).not.toBeNull()

    const outside = host.querySelector<HTMLElement>('[data-testid="outside"]')!
    await user.click(outside)
    await flush()
    await flush()
    expect(document.querySelector('[role="menu"]')).toBeNull()
    expect(updates).toHaveBeenLastCalledWith(false)
    expect(document.activeElement).toBe(outside)
  })

  it('keeps the filter input focused while arrowing through items and selects with Enter', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const selected = vi.fn()
    const { host } = mountView(() => (
      <DropdownMenuRoot>
        <DropdownMenuTrigger data-testid="trigger">Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuFilter
            data-testid="filter"
            autoFocus
            onUpdateModelValue={updates}
          />
          <DropdownMenuItem data-testid="apple" onSelect={selected}>
            Apple
          </DropdownMenuItem>
          <DropdownMenuItem data-testid="banana" onSelect={selected}>
            Banana
          </DropdownMenuItem>
          <DropdownMenuItem data-testid="cherry" onSelect={selected}>
            Cherry
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuRoot>
    ))
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="trigger"]')!,
    )
    await flush()
    const filter = document.querySelector<HTMLInputElement>(
      '[data-testid="filter"]',
    )!
    filter.focus()

    await user.keyboard('ban')
    await flush()
    expect(filter.value).toBe('ban')
    expect(updates).toHaveBeenCalledWith('ban')
    expect(filter.getAttribute('role')).toBe('searchbox')

    await user.keyboard('{ArrowDown}')
    await flush()
    // The filter field keeps focus; only the active item changes.
    expect(document.activeElement).toBe(filter)
    expect(
      document.querySelector('[role="menu"] [data-highlighted]'),
    ).not.toBeNull()
    const activeId = filter.getAttribute('aria-activedescendant')
    expect(activeId).toBeTruthy()
    expect(
      document.getElementById(activeId!)?.hasAttribute('data-highlighted'),
    ).toBe(true)

    await user.keyboard('{Enter}')
    await flush()
    await flush()
    expect(selected).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[role="menu"]')).toBeNull()
  })

  it('honors controlled open state and reports refused changes', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <DropdownMenuRoot open={false} onOpenChange={updates}>
        <DropdownMenuTrigger data-testid="trigger">Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuRoot>
    ))
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="trigger"]')!,
    )
    await flush()
    expect(updates).toHaveBeenCalledWith(true)
    expect(document.querySelector('[role="menu"]')).toBeNull()
  })

  it('accepts controlled open state updates', async () => {
    const user = userEvent.setup()
    const open = ref(false)
    const { host } = mountView(() => (
      <DropdownMenuRoot
        open={open.value}
        onOpenChange={(value) => {
          open.value = value
        }}
      >
        <DropdownMenuTrigger data-testid="trigger">Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuRoot>
    ))
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!

    await user.click(trigger)
    await flush()
    expect(open.value).toBe(true)
    expect(document.querySelector('[role="menu"]')).not.toBeNull()

    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(open.value).toBe(false)
    expect(document.querySelector('[role="menu"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('keeps checkbox/radio state, indicators and uncontrolled updates working', async () => {
    const user = userEvent.setup()
    const checkboxValue = ref<boolean | 'indeterminate'>(false)
    const radioValue = ref('a')
    const indeterminateValue = ref<boolean | 'indeterminate'>('indeterminate')
    const checkboxUpdates = vi.fn()
    const radioUpdates = vi.fn()
    const uncontrolledUpdates = vi.fn()

    mountView(() => (
      <DropdownMenuRoot open>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
          <DropdownMenuCheckboxItem
            data-testid="checkbox"
            modelValue={checkboxValue.value}
            onUpdateModelValue={(value) => {
              checkboxUpdates(value)
              checkboxValue.value = value
            }}
          >
            <DropdownMenuItemIndicator data-testid="checkbox-indicator">
              ✓
            </DropdownMenuItemIndicator>
            Checked item
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            data-testid="uncontrolled"
            onUpdateModelValue={uncontrolledUpdates}
          >
            Uncontrolled item
          </DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup
            data-testid="radio-group"
            modelValue={radioValue.value}
            onUpdateModelValue={(value) => {
              radioUpdates(value)
              radioValue.value = value
            }}
          >
            <DropdownMenuRadioItem data-testid="radio-a" value="a">
              A
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem data-testid="radio-b" value="b">
              <DropdownMenuItemIndicator data-testid="radio-indicator">
                •
              </DropdownMenuItemIndicator>
              B
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuCheckboxItem
            data-testid="indeterminate"
            modelValue={indeterminateValue.value}
            onUpdateModelValue={(value) => {
              indeterminateValue.value = value
            }}
          >
            Mixed item
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenuRoot>
    ))
    await flush()

    const checkbox = document.querySelector<HTMLElement>(
      '[data-testid="checkbox"]',
    )!
    expect(checkbox.getAttribute('role')).toBe('menuitemcheckbox')
    expect(checkbox.getAttribute('aria-checked')).toBe('false')
    expect(checkbox.getAttribute('data-state')).toBe('unchecked')
    expect(
      document.querySelector('[data-testid="checkbox-indicator"]'),
    ).toBeNull()

    await user.click(checkbox)
    await flush()
    expect(checkboxUpdates).toHaveBeenLastCalledWith(true)
    expect(checkboxValue.value).toBe(true)
    expect(checkbox.getAttribute('aria-checked')).toBe('true')
    expect(checkbox.getAttribute('data-state')).toBe('checked')
    expect(
      document
        .querySelector('[data-testid="checkbox-indicator"]')
        ?.getAttribute('data-state'),
    ).toBe('checked')
    // The root is controlled open, so selecting does not dismiss it.
    expect(document.querySelector('[role="menu"]')).not.toBeNull()

    const uncontrolled = document.querySelector<HTMLElement>(
      '[data-testid="uncontrolled"]',
    )!
    await user.click(uncontrolled)
    await flush()
    expect(uncontrolledUpdates).toHaveBeenLastCalledWith(true)
    expect(uncontrolled.getAttribute('aria-checked')).toBe('true')
    await user.click(uncontrolled)
    await flush()
    expect(uncontrolledUpdates).toHaveBeenLastCalledWith(false)
    expect(uncontrolled.getAttribute('aria-checked')).toBe('false')

    const radioA = document.querySelector<HTMLElement>(
      '[data-testid="radio-a"]',
    )!
    const radioB = document.querySelector<HTMLElement>(
      '[data-testid="radio-b"]',
    )!
    expect(radioA.getAttribute('role')).toBe('menuitemradio')
    expect(radioA.getAttribute('aria-checked')).toBe('true')
    expect(radioB.getAttribute('aria-checked')).toBe('false')
    expect(document.querySelector('[data-testid="radio-indicator"]')).toBeNull()

    await user.click(radioB)
    await flush()
    expect(radioUpdates).toHaveBeenLastCalledWith('b')
    expect(radioValue.value).toBe('b')
    expect(radioA.getAttribute('aria-checked')).toBe('false')
    expect(radioB.getAttribute('aria-checked')).toBe('true')
    expect(
      document
        .querySelector('[data-testid="radio-indicator"]')
        ?.getAttribute('data-state'),
    ).toBe('checked')

    const indeterminate = document.querySelector<HTMLElement>(
      '[data-testid="indeterminate"]',
    )!
    expect(indeterminate.getAttribute('aria-checked')).toBe('mixed')
    expect(indeterminate.getAttribute('data-state')).toBe('indeterminate')
    await user.click(indeterminate)
    await flush()
    expect(indeterminateValue.value).toBe(true)
    expect(indeterminate.getAttribute('aria-checked')).toBe('true')
    expect(indeterminate.getAttribute('data-state')).toBe('checked')
  })

  it('opens and closes a submenu from the keyboard and keeps focus under control', async () => {
    const user = userEvent.setup()
    const selected = vi.fn()
    const { host } = mountView(() => (
      <DropdownMenuRoot>
        <DropdownMenuTrigger data-testid="trigger">Open</DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent data-testid="content">
            <DropdownMenuItem data-testid="before">Before</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger data-testid="sub-trigger">
                More
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent data-testid="sub-content">
                  <DropdownMenuItem data-testid="sub-item" onSelect={selected}>
                    Sub action
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenuRoot>
    ))
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    trigger.focus()

    await user.keyboard('{ArrowDown}')
    await flush()
    await user.keyboard('{ArrowDown}')
    await flush()
    const subTrigger = document.querySelector<HTMLElement>(
      '[data-testid="sub-trigger"]',
    )!
    expect(document.activeElement).toBe(subTrigger)
    expect(subTrigger.getAttribute('aria-haspopup')).toBe('menu')
    expect(subTrigger.getAttribute('aria-expanded')).toBe('false')

    await user.keyboard('{ArrowRight}')
    await flush()
    const subContent = document.querySelector<HTMLElement>(
      '[data-testid="sub-content"]',
    )!
    expect(subContent).not.toBeNull()
    expect(subTrigger.getAttribute('aria-expanded')).toBe('true')
    expect(subTrigger.getAttribute('aria-controls')).toBe(subContent.id)
    const subItem = subContent.querySelector<HTMLElement>(
      '[data-testid="sub-item"]',
    )!
    expect(document.activeElement).toBe(subItem)

    // Left closes only the submenu and returns focus to its trigger.
    await user.keyboard('{ArrowLeft}')
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="sub-content"]')).toBeNull()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
    expect(document.activeElement).toBe(subTrigger)

    // Escape inside the submenu closes the whole menu tree.
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.querySelector('[data-testid="sub-content"]')).not.toBeNull()
    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="sub-content"]')).toBeNull()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)

    // Selecting a submenu item closes the root menu and reports selection.
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    await flush()
    await user.keyboard('{ArrowDown}')
    await flush()
    await user.keyboard('{ArrowRight}')
    await flush()
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="sub-item"]')!,
    )
    await flush()
    await flush()
    expect(selected).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[role="menu"]')).toBeNull()
  })

  it('keeps closed content mounted and hidden when unmountOnHide is false; forceMount renders it', async () => {
    const user = userEvent.setup()
    mountView(() => (
      <DropdownMenuRoot unmountOnHide={false}>
        <DropdownMenuTrigger data-testid="trigger">Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuRoot>
    ))
    await flush()
    let content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(content).not.toBeNull()
    expect(content.hidden).toBe(true)
    expect(content.getAttribute('data-state')).toBe('closed')

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="trigger"]')!,
    )
    await flush()
    content = document.querySelector<HTMLElement>('[data-testid="content"]')!
    expect(content.hidden).toBe(false)
    expect(content.getAttribute('data-state')).toBe('open')

    await user.keyboard('{Escape}')
    await flush()
    await flush()
    content = document.querySelector<HTMLElement>('[data-testid="content"]')!
    expect(content).not.toBeNull()
    expect(content.hidden).toBe(true)
    expect(content.getAttribute('data-state')).toBe('closed')

    cleanupMounted()
    mountView(() => (
      <DropdownMenuRoot>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="forced" forceMount>
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuRoot>
    ))
    await flush()
    const forced = document.querySelector<HTMLElement>(
      '[data-testid="forced"]',
    )!
    expect(forced).not.toBeNull()
    expect(forced.hidden).toBe(false)
    expect(forced.getAttribute('data-state')).toBe('closed')
  })
})

describe('ContextMenu', () => {
  function ContextBasic(props: {
    onUpdate?: (open: boolean) => void
    onSelect?: (event: Event) => void
  }) {
    return (
      <ContextMenuRoot onOpenChange={props.onUpdate}>
        <ContextMenuTrigger data-testid="context-trigger" tabIndex={0}>
          Right click area
        </ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuContent data-testid="context-content">
            <ContextMenuItem
              data-testid="context-item"
              onSelect={props.onSelect}
            >
              Run
            </ContextMenuItem>
            <ContextMenuItem>Second</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenuPortal>
      </ContextMenuRoot>
    )
  }

  it('opens from a right click, focuses the content, wires ARIA and closes on selection', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const selected = vi.fn()
    const { host } = mountView(() => (
      <ContextBasic onUpdate={updates} onSelect={selected} />
    ))
    const trigger = host.querySelector<HTMLElement>(
      '[data-testid="context-trigger"]',
    )!

    await user.pointer({ keys: '[MouseRight]', target: trigger })
    await flush()

    const content = document.querySelector<HTMLElement>(
      '[data-testid="context-content"]',
    )!
    expect(content).not.toBeNull()
    expect(host.querySelector('[data-testid="context-content"]')).toBeNull()
    expect(content.getAttribute('role')).toBe('menu')
    expect(content.getAttribute('aria-labelledby')).toBe(trigger.id)
    expect(content.getAttribute('data-side')).toBe('right')
    expect(trigger.getAttribute('data-state')).toBe('open')
    expect(updates).toHaveBeenLastCalledWith(true)
    // Pointer openings focus the content rather than the first item.
    expect(document.activeElement).toBe(content)

    await user.click(
      content.querySelector<HTMLElement>('[data-testid="context-item"]')!,
    )
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="context-content"]')).toBeNull()
    expect(updates).toHaveBeenLastCalledWith(false)
    expect(selected).toHaveBeenCalledTimes(1)
  })

  it('opens from the ContextMenu key, focuses the first item and restores focus on Escape', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => <ContextBasic onUpdate={updates} />)
    const trigger = host.querySelector<HTMLElement>(
      '[data-testid="context-trigger"]',
    )!
    trigger.focus()
    expect(document.activeElement).toBe(trigger)

    await user.keyboard('{ContextMenu}')
    await flush()
    const content = document.querySelector<HTMLElement>(
      '[data-testid="context-content"]',
    )!
    expect(content).not.toBeNull()
    expect(document.activeElement).toBe(
      content.querySelector<HTMLElement>('[data-testid="context-item"]'),
    )
    expect(updates).toHaveBeenLastCalledWith(true)

    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="context-content"]')).toBeNull()
    expect(updates).toHaveBeenLastCalledWith(false)
    expect(document.activeElement).toBe(trigger)
  })

  it('opens with Shift+F10 and supports Portal content', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <ContextBasic />)
    const trigger = host.querySelector<HTMLElement>(
      '[data-testid="context-trigger"]',
    )!
    trigger.focus()
    await user.keyboard('{Shift>}{F10}{/Shift}')
    await flush()
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
    await user.keyboard('{Escape}')
    await flush()
  })

  it('opens on a touch long press and moves instead of toggling when right-clicked while open', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <ContextMenuRoot pressOpenDelay={0} onOpenChange={updates}>
        <ContextMenuTrigger data-testid="trigger">Area</ContextMenuTrigger>
        <ContextMenuContent data-testid="content">
          <ContextMenuItem>One</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenuRoot>
    ))
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    const event = new Event('pointerdown', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'pointerType', { value: 'touch' })
    Object.defineProperty(event, 'clientX', { value: 12 })
    Object.defineProperty(event, 'clientY', { value: 34 })
    trigger.dispatchEvent(event)
    await new Promise((resolve) => setTimeout(resolve, 20))
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
    expect(updates).toHaveBeenCalledTimes(1)
    expect(updates).toHaveBeenLastCalledWith(true)

    await user.pointer({ keys: '[MouseRight]', target: trigger })
    await flush()
    // A right click on the trigger while open moves the menu rather than
    // dismissing and reopening it.
    expect(updates).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
    expect(trigger.getAttribute('data-state')).toBe('open')
  })

  it('honors controlled open state and reports refused changes', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <ContextMenuRoot open={false} onOpenChange={updates}>
        <ContextMenuTrigger data-testid="trigger">Area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>One</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenuRoot>
    ))
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!

    await user.pointer({ keys: '[MouseRight]', target: trigger })
    await flush()
    expect(updates).toHaveBeenCalledWith(true)
    expect(document.querySelector('[role="menu"]')).toBeNull()

    cleanupMounted()
    const open = ref(false)
    const accepted = mountView(() => (
      <ContextMenuRoot
        open={open.value}
        onOpenChange={(value) => {
          open.value = value
        }}
      >
        <ContextMenuTrigger data-testid="trigger">Area</ContextMenuTrigger>
        <ContextMenuContent data-testid="content">
          <ContextMenuItem>One</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenuRoot>
    ))
    await user.pointer({
      keys: '[MouseRight]',
      target: accepted.host.querySelector<HTMLElement>(
        '[data-testid="trigger"]',
      )!,
    })
    await flush()
    expect(open.value).toBe(true)
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
  })
})

describe('Menubar', () => {
  function MenubarExample(props: {
    onUpdate?: (value: string) => void
    modelValue?: string
    loop?: boolean
    orientation?: 'horizontal' | 'vertical'
  }) {
    return (
      <MenubarRoot
        data-testid="menubar"
        modelValue={props.modelValue}
        onUpdateModelValue={props.onUpdate}
        loop={props.loop}
        orientation={props.orientation}
      >
        <MenubarMenu value="file">
          <MenubarTrigger data-testid="file-trigger">File</MenubarTrigger>
          <MenubarPortal>
            <MenubarContent data-testid="file-content">
              <MenubarItem data-testid="new-item">New</MenubarItem>
              <MenubarCheckboxItem data-testid="wrap-item">
                Word wrap
              </MenubarCheckboxItem>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
        <MenubarMenu value="edit">
          <MenubarTrigger data-testid="edit-trigger" disabled>
            Edit
          </MenubarTrigger>
          <MenubarPortal>
            <MenubarContent data-testid="edit-content">
              <MenubarItem>Undo</MenubarItem>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
        <MenubarMenu value="view">
          <MenubarTrigger data-testid="view-trigger">View</MenubarTrigger>
          <MenubarPortal>
            <MenubarContent data-testid="view-content">
              <MenubarItem data-testid="zoom-item">Zoom</MenubarItem>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
      </MenubarRoot>
    )
  }

  it('roves horizontal focus with the arrow keys, skipping disabled triggers', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <MenubarExample loop />)
    const file = host.querySelector<HTMLElement>(
      '[data-testid="file-trigger"]',
    )!
    const view = host.querySelector<HTMLElement>(
      '[data-testid="view-trigger"]',
    )!
    expect(
      host.querySelector('[role="menubar"]')?.getAttribute('aria-orientation'),
    ).toBe('horizontal')

    file.focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.activeElement).toBe(view)

    await user.keyboard('{ArrowLeft}')
    await flush()
    expect(document.activeElement).toBe(file)

    await user.keyboard('{End}')
    await flush()
    expect(document.activeElement).toBe(view)

    await user.keyboard('{Home}')
    await flush()
    expect(document.activeElement).toBe(file)
    expect(document.querySelector('[role="menu"]')).toBeNull()
  })

  it('supports vertical roving without opening a menu', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <MenubarExample orientation="vertical" loop />
    ))
    const file = host.querySelector<HTMLElement>(
      '[data-testid="file-trigger"]',
    )!
    const view = host.querySelector<HTMLElement>(
      '[data-testid="view-trigger"]',
    )!
    expect(
      host.querySelector('[role="menubar"]')?.getAttribute('aria-orientation'),
    ).toBe('vertical')

    file.focus()
    await user.keyboard('{ArrowDown}')
    await flush()
    expect(document.activeElement).toBe(view)
    expect(document.querySelector('[role="menu"]')).toBeNull()
    expect(file.getAttribute('aria-expanded')).toBe('false')
  })

  it('opens a menu, focuses its first item and switches menus with the arrow keys', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <MenubarExample loop />)
    const file = host.querySelector<HTMLElement>(
      '[data-testid="file-trigger"]',
    )!
    const view = host.querySelector<HTMLElement>(
      '[data-testid="view-trigger"]',
    )!

    await user.click(file)
    await flush()
    expect(
      document.querySelector('[data-testid="file-content"]'),
    ).not.toBeNull()
    expect(file.getAttribute('aria-expanded')).toBe('true')

    await user.keyboard('{ArrowDown}')
    await flush()
    expect(document.activeElement).toBe(
      document.querySelector('[data-testid="new-item"]'),
    )

    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.querySelector('[data-testid="file-content"]')).toBeNull()
    expect(
      document.querySelector('[data-testid="view-content"]'),
    ).not.toBeNull()
    expect(file.getAttribute('aria-expanded')).toBe('false')
    expect(view.getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(
      document.querySelector('[data-testid="zoom-item"]'),
    )

    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="view-content"]')).toBeNull()
    expect(view.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(view)
  })

  it('switches open menus when hovering another trigger', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <MenubarExample />)
    const file = host.querySelector<HTMLElement>(
      '[data-testid="file-trigger"]',
    )!
    const view = host.querySelector<HTMLElement>(
      '[data-testid="view-trigger"]',
    )!
    await user.click(file)
    await flush()
    expect(
      document.querySelector('[data-testid="file-content"]'),
    ).not.toBeNull()

    await user.hover(view)
    await flush()
    expect(document.querySelector('[data-testid="file-content"]')).toBeNull()
    expect(
      document.querySelector('[data-testid="view-content"]'),
    ).not.toBeNull()
    expect(view.getAttribute('aria-expanded')).toBe('true')

    await user.keyboard('{Escape}')
    await flush()
  })

  it('switches menus from inside a submenu and lets selection close the menubar', async () => {
    const user = userEvent.setup()
    const selected = vi.fn()
    const { host } = mountView(() => (
      <MenubarRoot loop>
        <MenubarMenu value="file">
          <MenubarTrigger data-testid="file-trigger">File</MenubarTrigger>
          <MenubarPortal>
            <MenubarContent data-testid="file-content">
              <MenubarSub>
                <MenubarSubTrigger data-testid="tools">Tools</MenubarSubTrigger>
                <MenubarSubContent data-testid="tools-content">
                  <MenubarItem data-testid="tools-item" onSelect={selected}>
                    Tools action
                  </MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
        <MenubarMenu value="view">
          <MenubarTrigger data-testid="view-trigger">View</MenubarTrigger>
          <MenubarPortal>
            <MenubarContent data-testid="view-content">
              <MenubarItem data-testid="zoom-item">Zoom</MenubarItem>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
      </MenubarRoot>
    ))
    const trigger = host.querySelector<HTMLElement>(
      '[data-testid="file-trigger"]',
    )!
    await user.click(trigger)
    await flush()
    await user.keyboard('{ArrowDown}')
    await flush()
    const tools = document.querySelector<HTMLElement>('[data-testid="tools"]')!
    expect(document.activeElement).toBe(tools)
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(
      document.querySelector('[data-testid="tools-content"]'),
    ).not.toBeNull()
    expect(document.activeElement).toBe(
      document.querySelector('[data-testid="tools-item"]'),
    )

    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.querySelector('[data-testid="file-content"]')).toBeNull()
    expect(document.querySelector('[data-testid="tools-content"]')).toBeNull()
    expect(
      document.querySelector('[data-testid="view-content"]'),
    ).not.toBeNull()
    expect(document.activeElement).toBe(
      document.querySelector('[data-testid="zoom-item"]'),
    )

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="zoom-item"]')!,
    )
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="view-content"]')).toBeNull()
  })

  it('honors a controlled modelValue', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const open = ref('')
    mountView(() => (
      <MenubarRoot
        modelValue={open.value}
        onUpdateModelValue={(value) => {
          updates(value)
          open.value = value
        }}
      >
        <MenubarMenu value="file">
          <MenubarTrigger data-testid="file-trigger">File</MenubarTrigger>
          <MenubarContent data-testid="file-content">
            <MenubarItem>New</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </MenubarRoot>
    ))
    await flush()
    open.value = 'file'
    await flush()
    expect(
      document.querySelector('[data-testid="file-content"]'),
    ).not.toBeNull()

    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(updates).toHaveBeenLastCalledWith('')
    expect(open.value).toBe('')
    expect(document.querySelector('[data-testid="file-content"]')).toBeNull()
  })

  it('toggles checkbox items and closes when an item is selected', async () => {
    const user = userEvent.setup()
    const checked = ref(false)
    mountView(() => (
      <MenubarRoot>
        <MenubarMenu value="file">
          <MenubarTrigger data-testid="file-trigger">File</MenubarTrigger>
          <MenubarContent data-testid="file-content">
            <MenubarCheckboxItem
              data-testid="wrap"
              modelValue={checked.value}
              onUpdateModelValue={(value) => {
                checked.value = value
              }}
            >
              Word wrap
            </MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </MenubarRoot>
    ))
    const trigger = document.querySelector<HTMLElement>(
      '[data-testid="file-trigger"]',
    )!
    await user.click(trigger)
    await flush()
    const item = document.querySelector<HTMLElement>('[data-testid="wrap"]')!
    expect(item.getAttribute('aria-checked')).toBe('false')
    await user.click(item)
    await flush()
    await flush()
    expect(checked.value).toBe(true)
    expect(document.querySelector('[data-testid="file-content"]')).toBeNull()

    await user.click(trigger)
    await flush()
    const reopened = document.querySelector<HTMLElement>(
      '[data-testid="wrap"]',
    )!
    expect(reopened.getAttribute('aria-checked')).toBe('true')
  })
})

describe('Menu SSR', () => {
  it('renders closed and initially open menus without a layout environment', () => {
    const closed = renderToString(
      <DropdownMenuRoot>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuRoot>,
    )
    expect(closed).toContain('aria-haspopup="menu"')
    expect(closed).toContain('aria-expanded="false"')
    expect(closed).not.toContain('role="menu"')

    const open = renderToString(
      <DropdownMenuRoot open>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent>
            <DropdownMenuItem>One</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenuRoot>,
    )
    expect(open).toContain('role="menu"')
    expect(open).toContain('data-state="open"')
    expect(open).toContain('aria-labelledby="')
    expect(open).toContain('One')

    const context = renderToString(
      <ContextMenuRoot open>
        <ContextMenuTrigger>Area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Run</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenuRoot>,
    )
    expect(context).toContain('data-state="open"')
    expect(context).toContain('role="menu"')
    expect(context).toContain('Run')

    const menubar = renderToString(
      <MenubarRoot defaultValue="file">
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </MenubarRoot>,
    )
    expect(menubar).toContain('role="menubar"')
    expect(menubar).toContain('role="menuitem"')
    expect(menubar).toContain('role="menu"')
    expect(menubar).toContain('New')
  })
})
