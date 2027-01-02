import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ToggleGroupItem, ToggleGroupRoot } from '@actview/reka-ui/toggle-group'
import {
  ToolbarButton,
  ToolbarLink,
  ToolbarRoot,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from '@actview/reka-ui/toolbar'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function ToggleGroupExample(props: {
  type?: 'single' | 'multiple'
  defaultValue?: string | string[]
  rovingFocus?: boolean
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  loop?: boolean
  disabled?: boolean
  name?: string
  required?: boolean
  onUpdate?: (value: any) => void
}) {
  return (
    <ToggleGroupRoot
      type={props.type}
      defaultValue={props.defaultValue}
      rovingFocus={props.rovingFocus}
      orientation={props.orientation}
      dir={props.dir}
      loop={props.loop}
      disabled={props.disabled}
      name={props.name}
      required={props.required}
      onUpdateModelValue={props.onUpdate}
    >
      <ToggleGroupItem value="left" data-testid="left">
        Left
      </ToggleGroupItem>
      <ToggleGroupItem value="center" data-testid="center">
        Center
      </ToggleGroupItem>
      <ToggleGroupItem value="right" data-testid="right">
        Right
      </ToggleGroupItem>
    </ToggleGroupRoot>
  )
}

describe('ToggleGroup', () => {
  it('selects one pressed item and lets a single group clear its value', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <ToggleGroupExample orientation="horizontal" onUpdate={changes} />
    ))
    const group = host.querySelector<HTMLElement>('[role="group"]')!
    const items = Array.from(host.querySelectorAll<HTMLButtonElement>('button'))
    expect(group.getAttribute('data-orientation')).toBe('horizontal')
    expect(items.map((item) => item.tabIndex)).toEqual([0, -1, -1])
    expect(
      items.every((item) => item.getAttribute('aria-pressed') === 'false'),
    ).toBe(true)

    await user.click(items[1])
    await flush()
    expect(changes).toHaveBeenLastCalledWith('center')
    expect(items.map((item) => item.getAttribute('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
    ])
    expect(items.map((item) => item.tabIndex)).toEqual([-1, 0, -1])
    expect(items[1].getAttribute('data-state')).toBe('on')

    await user.click(items[1])
    await flush()
    expect(changes).toHaveBeenLastCalledWith(undefined)
    expect(
      items.every((item) => item.getAttribute('aria-pressed') === 'false'),
    ).toBe(true)
  })

  it('adds and removes values in multiple mode', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <ToggleGroupExample
        type="multiple"
        defaultValue={['left']}
        onUpdate={changes}
      />
    ))
    const items = Array.from(host.querySelectorAll<HTMLButtonElement>('button'))
    expect(items[0].getAttribute('aria-pressed')).toBe('true')
    expect(items[1].getAttribute('aria-pressed')).toBe('false')

    await user.click(items[1])
    await flush()
    expect(changes).toHaveBeenLastCalledWith(['left', 'center'])
    expect(items[0].getAttribute('aria-pressed')).toBe('true')
    expect(items[1].getAttribute('aria-pressed')).toBe('true')

    await user.click(items[0])
    await flush()
    expect(changes).toHaveBeenLastCalledWith(['center'])
    expect(items[0].getAttribute('aria-pressed')).toBe('false')
  })

  it('uses the first pressed item as the initial tab stop in multiple mode', async () => {
    const { host } = mountView(() => (
      <ToggleGroupExample type="multiple" defaultValue={['center', 'right']} />
    ))
    await flush()
    const items = Array.from(host.querySelectorAll<HTMLButtonElement>('button'))
    expect(items.map((item) => item.tabIndex)).toEqual([-1, 0, -1])
  })

  it('moves focus with arrow keys without changing pressed state, then Space toggles', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <ToggleGroupExample orientation="horizontal" onUpdate={changes} />
    ))
    const items = Array.from(host.querySelectorAll<HTMLButtonElement>('button'))
    items[0].focus()

    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.activeElement).toBe(items[1])
    expect(changes).not.toHaveBeenCalled()
    expect(items[1].getAttribute('aria-pressed')).toBe('false')

    await user.keyboard('{End}')
    expect(document.activeElement).toBe(items[2])
    await user.keyboard('{Home}')
    expect(document.activeElement).toBe(items[0])
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(items[2])

    await user.keyboard(' ')
    await flush()
    expect(changes).toHaveBeenLastCalledWith('right')
    expect(items[2].getAttribute('aria-pressed')).toBe('true')
  })

  it('does not add roving tab stops when rovingFocus is false', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <ToggleGroupExample rovingFocus={false} orientation="horizontal" />
    ))
    const items = Array.from(host.querySelectorAll<HTMLButtonElement>('button'))
    expect(items.map((item) => item.tabIndex)).toEqual([0, 0, 0])

    items[0].focus()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(items[0])
  })

  it('rejects controlled changes without mirroring them', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function Controlled() {
      return (
        <ToggleGroupRoot
          type="single"
          modelValue="left"
          onUpdateModelValue={changes}
        >
          <ToggleGroupItem value="left">Left</ToggleGroupItem>
          <ToggleGroupItem value="right">Right</ToggleGroupItem>
        </ToggleGroupRoot>
      )
    }
    const { host } = mount(Controlled)
    const items = host.querySelectorAll<HTMLButtonElement>('button')
    await user.click(items[1])
    await flush()
    expect(changes).toHaveBeenCalledWith('right')
    expect(items[0].getAttribute('aria-pressed')).toBe('true')
    expect(items[1].getAttribute('aria-pressed')).toBe('false')
  })

  it('submits scalar and multi-value form fields, and omits disabled groups', async () => {
    function Forms() {
      return (
        <div>
          <form data-testid="single">
            <ToggleGroupExample
              type="single"
              defaultValue="center"
              name="align"
              required
            />
          </form>
          <form data-testid="multiple">
            <ToggleGroupExample
              type="multiple"
              defaultValue={['left', 'right']}
              name="styles"
            />
          </form>
          <form data-testid="disabled">
            <ToggleGroupExample
              type="single"
              defaultValue="left"
              name="disabled"
              disabled
            />
          </form>
        </div>
      )
    }
    const { host } = mount(Forms)
    await flush()
    const singleForm = host.querySelector<HTMLFormElement>(
      '[data-testid="single"]',
    )!
    const multipleForm = host.querySelector<HTMLFormElement>(
      '[data-testid="multiple"]',
    )!
    const disabledForm = host.querySelector<HTMLFormElement>(
      '[data-testid="disabled"]',
    )!

    expect([...new FormData(singleForm)]).toEqual([['align', 'center']])
    expect([...new FormData(multipleForm)]).toEqual([
      ['styles[0]', 'left'],
      ['styles[1]', 'right'],
    ])
    expect([...new FormData(disabledForm)]).toEqual([])
    const hidden =
      singleForm.querySelector<HTMLInputElement>('input[type="text"]')!
    expect(hidden.required).toBe(true)
    expect(hidden.getAttribute('aria-hidden')).toBe('true')
    expect(hidden.tabIndex).toBe(-1)
  })
})

function ToolbarExample(props: {
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  loop?: boolean
  defaultValue?: string
  onLinkClick?: () => void
}) {
  return (
    <ToolbarRoot
      orientation={props.orientation}
      dir={props.dir}
      loop={props.loop}
      aria-label="Editor"
    >
      <ToolbarButton data-testid="undo">Undo</ToolbarButton>
      <ToolbarButton data-testid="redo" disabled>
        Redo
      </ToolbarButton>
      <ToolbarLink data-testid="docs" href="#docs" onClick={props.onLinkClick}>
        Docs
      </ToolbarLink>
      <ToolbarSeparator data-testid="separator" />
      <ToolbarToggleGroup
        type="single"
        defaultValue={props.defaultValue ?? 'center'}
      >
        <ToolbarToggleItem value="left" data-testid="left">
          Left
        </ToolbarToggleItem>
        <ToolbarToggleItem value="center" data-testid="center">
          Center
        </ToolbarToggleItem>
        <ToolbarToggleItem value="right" data-testid="right">
          Right
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
    </ToolbarRoot>
  )
}

describe('Toolbar', () => {
  it('renders toolbar semantics, one roving tab stop, a separator and a toggle group', async () => {
    const { host } = mountView(() => <ToolbarExample defaultValue="center" />)
    await flush()
    const toolbar = host.querySelector<HTMLElement>('[role="toolbar"]')!
    const undo = host.querySelector<HTMLElement>('[data-testid="undo"]')!
    const redo = host.querySelector<HTMLButtonElement>('[data-testid="redo"]')!
    const docs = host.querySelector<HTMLAnchorElement>('[data-testid="docs"]')!
    const left = host.querySelector<HTMLElement>('[data-testid="left"]')!
    const center = host.querySelector<HTMLElement>('[data-testid="center"]')!
    const separator = host.querySelector<HTMLElement>(
      '[data-testid="separator"]',
    )!
    const toggleGroup = host.querySelector<HTMLElement>('[role="group"]')!

    expect(toolbar.getAttribute('aria-orientation')).toBe('horizontal')
    expect(toolbar.getAttribute('dir')).toBe('ltr')
    expect(toolbar.getAttribute('data-orientation')).toBe('horizontal')
    expect(redo.disabled).toBe(true)
    expect(undo.tabIndex).toBe(0)
    expect(redo.tabIndex).toBe(-1)
    expect(docs.tabIndex).toBe(-1)
    expect(left.tabIndex).toBe(-1)
    expect(center.tabIndex).toBe(-1)
    expect(center.getAttribute('aria-pressed')).toBe('true')
    expect(separator.getAttribute('role')).toBe('separator')
    expect(separator.getAttribute('data-orientation')).toBe('horizontal')
    expect(toggleGroup.getAttribute('data-orientation')).toBe('horizontal')
    expect(toggleGroup.getAttribute('dir')).toBe('ltr')
    expect(host.querySelectorAll('[role="toolbar"]')).toHaveLength(1)
    expect(host.querySelectorAll('[data-roving-item-id]')).toHaveLength(6)
  })

  it('moves through buttons, links and toggle items, skipping disabled items', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <ToolbarExample defaultValue="center" />)
    const undo = host.querySelector<HTMLElement>('[data-testid="undo"]')!
    const docs = host.querySelector<HTMLElement>('[data-testid="docs"]')!
    const left = host.querySelector<HTMLElement>('[data-testid="left"]')!
    const center = host.querySelector<HTMLElement>('[data-testid="center"]')!
    const right = host.querySelector<HTMLElement>('[data-testid="right"]')!
    undo.focus()

    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(docs)
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(left)
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(center)
    await user.keyboard('{End}')
    expect(document.activeElement).toBe(right)
    await user.keyboard('{Home}')
    expect(document.activeElement).toBe(undo)
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(undo)
  })

  it('wraps with loop=true and supports vertical and RTL navigation', async () => {
    const user = userEvent.setup()
    const wrapped = mountView(() => (
      <ToolbarExample orientation="vertical" loop />
    ))
    const vertical =
      wrapped.host.querySelector<HTMLElement>('[role="toolbar"]')!
    const undo = wrapped.host.querySelector<HTMLElement>(
      '[data-testid="undo"]',
    )!
    const right = wrapped.host.querySelector<HTMLElement>(
      '[data-testid="right"]',
    )!
    expect(vertical.getAttribute('aria-orientation')).toBe('vertical')
    undo.focus()
    await user.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(right)
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(undo)

    const rtl = mountView(() => (
      <ToolbarExample orientation="horizontal" dir="rtl" />
    ))
    const rtlUndo = rtl.host.querySelector<HTMLElement>('[data-testid="undo"]')!
    const rtlDocs = rtl.host.querySelector<HTMLElement>('[data-testid="docs"]')!
    rtlUndo.focus()
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(rtlDocs)
  })

  it('clicks ToolbarLink with Space and Enter exactly once', async () => {
    const user = userEvent.setup()
    const clicks = vi.fn()
    const { host } = mountView(() => <ToolbarExample onLinkClick={clicks} />)
    const docs = host.querySelector<HTMLAnchorElement>('[data-testid="docs"]')!
    docs.focus()

    await user.keyboard(' ')
    await flush()
    expect(clicks).toHaveBeenCalledTimes(1)

    await user.keyboard('{Enter}')
    await flush()
    expect(clicks).toHaveBeenCalledTimes(2)
  })

  it('integrates toolbar roving focus with ToolbarToggleItem pressed state', async () => {
    const user = userEvent.setup()
    function OnlyToggles() {
      return (
        <ToolbarRoot aria-label="Alignment">
          <ToolbarToggleGroup type="single" defaultValue="right">
            <ToolbarToggleItem value="left" data-testid="left">
              {({ pressed, state, disabled }) => (
                <span data-testid="left-scope">
                  {String(pressed)}/{state}/{String(disabled)}
                </span>
              )}
            </ToolbarToggleItem>
            <ToolbarToggleItem value="center" data-testid="center">
              Center
            </ToolbarToggleItem>
            <ToolbarToggleItem value="right" data-testid="right">
              Right
            </ToolbarToggleItem>
          </ToolbarToggleGroup>
        </ToolbarRoot>
      )
    }
    const { host } = mount(OnlyToggles)
    const left = host.querySelector<HTMLElement>('[data-testid="left"]')!
    const center = host.querySelector<HTMLElement>('[data-testid="center"]')!
    const right = host.querySelector<HTMLElement>('[data-testid="right"]')!

    expect(right.getAttribute('aria-pressed')).toBe('true')
    expect(left.tabIndex).toBe(0)
    expect(center.tabIndex).toBe(-1)
    expect(right.tabIndex).toBe(-1)
    expect(host.querySelector('[data-testid="left-scope"]')?.textContent).toBe(
      'false/off/false',
    )

    left.focus()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(center)
    expect(center.getAttribute('aria-pressed')).toBe('false')
    await user.keyboard(' ')
    await flush()
    expect(center.getAttribute('aria-pressed')).toBe('true')
    expect(right.getAttribute('aria-pressed')).toBe('false')
    expect(host.querySelector('[data-testid="left-scope"]')?.textContent).toBe(
      'false/off/false',
    )
  })

  it('orients ToolbarSeparator with a vertical toolbar', async () => {
    const { host } = mountView(() => <ToolbarExample orientation="vertical" />)
    const separator = host.querySelector<HTMLElement>(
      '[data-testid="separator"]',
    )!
    expect(separator.getAttribute('data-orientation')).toBe('vertical')
    expect(separator.getAttribute('aria-orientation')).toBe('vertical')
  })
})
