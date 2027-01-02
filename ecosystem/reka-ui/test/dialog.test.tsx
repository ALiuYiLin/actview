import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '@actview/reka-ui/dialog'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

interface ExampleProps {
  open?: boolean
  modal?: boolean
  unmountOnHide?: boolean
  onOpenChange?: (open: boolean) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: PointerEvent) => void
  onOpenAutoFocus?: (event: Event) => void
  onCloseAutoFocus?: (event: Event) => void
}

function DialogExample(props: ExampleProps) {
  return (
    <div>
      <button data-testid="outside">Outside</button>
      <DialogRoot
        open={props.open}
        modal={props.modal}
        unmountOnHide={props.unmountOnHide}
        onOpenChange={props.onOpenChange}
      >
        <DialogTrigger data-testid="trigger">Open dialog</DialogTrigger>
        <DialogPortal>
          <DialogOverlay data-testid="overlay" />
          <DialogContent
            data-testid="content"
            onEscapeKeyDown={props.onEscapeKeyDown}
            onPointerDownOutside={props.onPointerDownOutside}
            onOpenAutoFocus={props.onOpenAutoFocus}
            onCloseAutoFocus={props.onCloseAutoFocus}
          >
            <DialogTitle>Delete project</DialogTitle>
            <DialogDescription>This action cannot be undone.</DialogDescription>
            <button data-testid="first">First action</button>
            <button data-testid="last">Last action</button>
            <DialogClose data-testid="close">Close</DialogClose>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    </div>
  )
}

function CustomTriggerButton(props: any) {
  const { class: className, children, ...rest } = props
  return (
    <button
      {...rest}
      data-testid="custom-trigger"
      class={['custom-trigger', className]}
    >
      {children}
    </button>
  )
}

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(
    document.querySelector<HTMLElement>('[data-testid="trigger"]')!,
  )
  await flush()
}

describe('Dialog', () => {
  it('opens through the trigger, portals content, wires ARIA and focuses the first control', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <DialogExample />)
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!

    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.querySelector('[data-testid="content"]')).toBeNull()

    await openDialog(user)

    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    const title = content.querySelector('h2')!
    const description = content.querySelector('p')!
    expect(content.parentElement).toBe(document.body)
    expect(content.getAttribute('role')).toBe('dialog')
    expect(content.getAttribute('aria-modal')).toBe('true')
    expect(content.getAttribute('aria-labelledby')).toBe(title.id)
    expect(content.getAttribute('aria-describedby')).toBe(description.id)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(trigger.getAttribute('aria-controls')).toBe(content.id)
    expect(document.activeElement).toBe(
      content.querySelector('[data-testid="first"]'),
    )
    expect(content.querySelector('[data-testid="overlay"]')).toBeNull()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <DialogExample />)
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await openDialog(user)

    await user.keyboard('{Escape}')
    await flush()
    await flush()

    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)
  })

  it('closes on overlay pointerdown and on DialogClose', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <DialogExample />)
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await openDialog(user)

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="overlay"]')!,
    )
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)

    await openDialog(user)
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="close"]')!,
    )
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })

  it('respects controlled state, including a refused close', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    mountView(() => <DialogExample open={true} onOpenChange={onOpenChange} />)
    await flush()

    await user.keyboard('{Escape}')
    await flush()
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()

    const accepted = vi.fn()
    function App() {
      const open = ref(false)
      return (
        <DialogExample
          open={open.value}
          onOpenChange={(next) => {
            accepted(next)
            open.value = next
          }}
        />
      )
    }
    cleanupMounted()
    const second = mount(App).host
    const trigger = second.querySelector<HTMLElement>(
      '[data-testid="trigger"]',
    )!
    await user.click(trigger)
    await flush()
    expect(accepted).toHaveBeenCalledWith(true)
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
  })

  it('lets consumers cancel Escape and outside-pointer dismissal', async () => {
    const user = userEvent.setup()
    const onEscapeKeyDown = vi.fn((event: KeyboardEvent) =>
      event.preventDefault(),
    )
    const onPointerDownOutside = vi.fn((event: PointerEvent) =>
      event.preventDefault(),
    )
    mountView(() => (
      <DialogExample
        onEscapeKeyDown={onEscapeKeyDown}
        onPointerDownOutside={onPointerDownOutside}
      />
    ))
    await openDialog(user)

    await user.keyboard('{Escape}')
    await flush()
    expect(onEscapeKeyDown).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="overlay"]')!,
    )
    await flush()
    expect(onPointerDownOutside).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
  })

  it('traps Tab focus and recovers programmatic focus outside', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <DialogExample />)
    await openDialog(user)
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    const first = content.querySelector<HTMLElement>('[data-testid="first"]')!
    const lastInside = content.querySelector<HTMLElement>(
      '[data-testid="close"]',
    )!
    expect(document.activeElement).toBe(first)

    await user.tab({ shift: true })
    expect(document.activeElement).toBe(lastInside)

    await user.tab()
    expect(document.activeElement).toBe(first)

    const outside = host.querySelector<HTMLElement>('[data-testid="outside"]')!
    outside.focus()
    await flush()
    expect(document.activeElement).toBe(first)
  })

  it('locks scrolling and pointer events, hides the page from assistive tech, then restores all three', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <DialogExample />)
    expect(document.body.style.overflow).toBe('')
    expect(document.body.style.pointerEvents).toBe('')

    await openDialog(user)
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.style.pointerEvents).toBe('none')
    expect(host.getAttribute('aria-hidden')).toBe('true')

    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.style.pointerEvents).toBe('')
    expect(host.hasAttribute('aria-hidden')).toBe(false)
  })

  it('keeps content mounted and hidden when unmountOnHide is false', async () => {
    const user = userEvent.setup()
    mountView(() => <DialogExample unmountOnHide={false} />)
    await flush()
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(content).not.toBeNull()
    expect(content.hasAttribute('hidden')).toBe(true)

    await openDialog(user)
    expect(content.hasAttribute('hidden')).toBe(false)
    const trigger = document.querySelector<HTMLElement>(
      '[data-testid="trigger"]',
    )!
    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBe(content)
    expect(content.hasAttribute('hidden')).toBe(true)
    expect(document.activeElement).toBe(trigger)
  })

  it('supports asChild native triggers and merges both click handlers', async () => {
    const user = userEvent.setup()
    const childClick = vi.fn()
    const { host } = mountView(() => (
      <DialogRoot>
        <DialogTrigger asChild class="from-trigger">
          <button
            data-testid="as-child-trigger"
            class="from-child"
            onClick={childClick}
          >
            Open
          </button>
        </DialogTrigger>
        <DialogPortal disabled>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>(
      '[data-testid="as-child-trigger"]',
    )!
    expect(trigger.getAttribute('role')).toBeNull()
    expect(trigger.classList.contains('from-trigger')).toBe(true)
    expect(trigger.classList.contains('from-child')).toBe(true)

    await user.click(trigger)
    await flush()
    expect(childClick).toHaveBeenCalledTimes(1)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(document.querySelector('[role="dialog"]')?.parentElement).not.toBe(
      document.body,
    )
  })

  it('supports asChild custom component triggers', async () => {
    const user = userEvent.setup()
    const childClick = vi.fn()
    const { host } = mountView(() => (
      <DialogRoot>
        <DialogTrigger asChild class="from-trigger">
          <CustomTriggerButton class="from-child" onClick={childClick}>
            Open custom
          </CustomTriggerButton>
        </DialogTrigger>
        <DialogPortal disabled>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>(
      '[data-testid="custom-trigger"]',
    )!
    expect(trigger).not.toBeNull()
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(trigger.classList.contains('from-trigger')).toBe(true)
    expect(trigger.classList.contains('from-child')).toBe(true)

    await user.click(trigger)
    await flush()
    expect(childClick).toHaveBeenCalledTimes(1)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
  })

  it('supports function children for explicit custom-element composition', async () => {
    const user = userEvent.setup()
    mountView(() => (
      <DialogRoot>
        <DialogTrigger>
          {({ ref, ...attrs }: any) => (
            <button {...attrs} ref={ref} data-testid="function-trigger">
              Custom trigger
            </button>
          )}
        </DialogTrigger>
        <DialogPortal disabled>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    ))
    await flush()
    const trigger = document.querySelector<HTMLElement>(
      '[data-testid="function-trigger"]',
    )!
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')
    await user.click(trigger)
    await flush()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
  })

  it('closes nested dialogs one layer at a time and restores locks after the outer closes', async () => {
    const user = userEvent.setup()
    mountView(() => (
      <DialogRoot>
        <DialogTrigger data-testid="outer-trigger">Outer</DialogTrigger>
        <DialogPortal>
          <DialogContent data-testid="outer-content">
            <DialogTitle>Outer</DialogTitle>
            <DialogDescription>Outer description</DialogDescription>
            <DialogRoot>
              <DialogTrigger data-testid="inner-trigger">Inner</DialogTrigger>
              <DialogPortal>
                <DialogContent data-testid="inner-content">
                  <DialogTitle>Inner</DialogTitle>
                  <DialogDescription>Inner description</DialogDescription>
                  <DialogClose data-testid="inner-close">
                    Close inner
                  </DialogClose>
                </DialogContent>
              </DialogPortal>
            </DialogRoot>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    ))
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="outer-trigger"]')!,
    )
    await flush()
    expect(
      document.querySelector('[data-testid="outer-content"]'),
    ).not.toBeNull()

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="inner-trigger"]')!,
    )
    await flush()
    expect(
      document.querySelector('[data-testid="inner-content"]'),
    ).not.toBeNull()
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.style.pointerEvents).toBe('none')

    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="inner-content"]')).toBeNull()
    expect(
      document.querySelector('[data-testid="outer-content"]'),
    ).not.toBeNull()
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.style.pointerEvents).toBe('none')

    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="outer-content"]')).toBeNull()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.style.pointerEvents).toBe('')
  })

  it('does not lock or trap in non-modal mode', async () => {
    const user = userEvent.setup()
    mountView(() => <DialogExample modal={false} />)
    await openDialog(user)
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(content.getAttribute('aria-modal')).toBeNull()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.style.pointerEvents).toBe('')

    const lastInside = content.querySelector<HTMLElement>(
      '[data-testid="close"]',
    )!
    lastInside.focus()
    await user.tab()
    expect(document.activeElement).not.toBe(lastInside)

    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })

  it('reports autofocus events once per open', async () => {
    const user = userEvent.setup()
    const onOpenAutoFocus = vi.fn()
    const onCloseAutoFocus = vi.fn()
    mountView(() => (
      <DialogExample
        onOpenAutoFocus={onOpenAutoFocus}
        onCloseAutoFocus={onCloseAutoFocus}
      />
    ))
    await openDialog(user)
    expect(onOpenAutoFocus).toHaveBeenCalledTimes(1)
    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(onCloseAutoFocus).toHaveBeenCalledTimes(1)
  })
})
