import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { defineComponent, nextTick, ref } from 'actview'
import {
  ToastAction,
  ToastArrow,
  ToastClose,
  ToastDescription,
  ToastPortal,
  ToastPositioner,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
  createToastManager,
  useToastManager,
} from '@actview/reka-ui/toast'
import type { UseToastManagerReturn } from '@actview/reka-ui/toast'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

/** Flush microtasks without touching timers, for use under fake timers. */
async function settle(rounds = 6): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await nextTick()
    await Promise.resolve()
  }
}

function useShortFakeTimers() {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
}

function getToast(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-swipe-direction]')
}

function getToastByText(text: string): HTMLElement | null {
  return (
    Array.from(
      document.querySelectorAll<HTMLElement>('[data-swipe-direction]'),
    ).find((element) => element.textContent?.includes(text)) ?? null
  )
}

function Basic(props: {
  duration?: number
  providerDuration?: number
  type?: 'foreground' | 'background'
  onOpenChange?: (open: boolean) => void
  onPause?: () => void
  onResume?: () => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onActionClick?: () => void
  closeOnClick?: boolean
}) {
  return (
    <ToastProvider duration={props.providerDuration ?? 5000}>
      <ToastRoot
        duration={props.duration ?? 0}
        type={props.type}
        onOpenChange={props.onOpenChange}
        onPause={props.onPause}
        onResume={props.onResume}
        onEscapeKeyDown={props.onEscapeKeyDown}
      >
        <ToastTitle>Saved</ToastTitle>
        <ToastDescription>Your changes are stored.</ToastDescription>
        <ToastAction
          altText="Undo changes"
          closeOnClick={props.closeOnClick}
          onClick={props.onActionClick}
        >
          Undo
        </ToastAction>
        <ToastClose>Close</ToastClose>
      </ToastRoot>
      <ToastViewport />
    </ToastProvider>
  )
}

describe('Toast basics', () => {
  it('renders a persistent toast into the viewport with roles, aria and live region', async () => {
    const updates = vi.fn()
    mountView(() => <Basic onOpenChange={updates} />)
    await flush()

    const region = document.querySelector<HTMLElement>('[role="region"]')!
    expect(region.getAttribute('aria-label')).toBe('Notifications (F8)')

    const viewport = document.querySelector<HTMLElement>('ol[tabindex="-1"]')!
    expect(viewport).toBeTruthy()
    const toast = getToast()!
    expect(toast.tagName).toBe('LI')
    expect(toast.getAttribute('data-state')).toBe('open')
    expect(toast.getAttribute('tabindex')).toBe('0')
    expect(toast.parentElement).toBe(viewport)
    expect(toast.textContent).toContain('Saved')
    expect(toast.textContent).toContain('Your changes are stored.')

    // The close button is focusable and marked as excluded from the announcement.
    const closeButton = Array.from(
      toast.querySelectorAll<HTMLButtonElement>('button'),
    ).find((button) => button.textContent === 'Close')!
    expect(closeButton.getAttribute('type')).toBe('button')
    expect(closeButton.hasAttribute('data-reka-toast-announce-exclude')).toBe(
      true,
    )

    // The live region is rendered after two animation frames / one second.
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    )
    await flush()
    const live = document.querySelector<HTMLElement>(
      '[role="alert"][aria-live]',
    )!
    expect(live).toBeTruthy()
    expect(live.getAttribute('aria-live')).toBe('assertive')
    expect(live.closest('[aria-hidden="true"]')).toBeNull()
    const announced = live.textContent ?? ''
    expect(announced).toContain('Notification')
    expect(announced).toContain('Saved')
    expect(announced).toContain('Your changes are stored.')
    // The action is announced through its alt text, not its visible label.
    expect(announced).toContain('Undo changes')
    expect(announced).not.toContain('Close')
    expect(announced).not.toContain('Undo\n')
    expect(announced).not.toMatch(/[[\]"]/)
    expect(updates).not.toHaveBeenCalled()
  }, 10000)

  it('uses polite announcements for background toasts', async () => {
    mountView(() => <Basic type="background" />)
    await flush()
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    )
    await flush()
    const live = document.querySelector<HTMLElement>(
      '[role="alert"][aria-live]',
    )!
    expect(live.getAttribute('aria-live')).toBe('polite')
  }, 10000)

  it('closes from the Close button and reports onOpenChange for an uncontrolled toast', async () => {
    vi.useRealTimers()
    const user = userEvent.setup()
    const updates = vi.fn()
    mountView(() => <Basic onOpenChange={updates} />)
    await flush()
    const closeButton = Array.from(getToast()!.querySelectorAll('button')).find(
      (button) => button.textContent === 'Close',
    )!
    await user.click(closeButton)
    await flush()
    expect(updates).toHaveBeenCalledWith(false)
    expect(getToast()).toBeNull()
  })

  it('supports a controlled open prop and respects a refused close', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const Fixture = defineComponent(function Fixture() {
      const open = ref(true)
      return () => (
        <ToastProvider>
          <ToastRoot
            open={open.value}
            duration={0}
            onOpenChange={(value) => {
              // Refuse to close: the parent keeps `open` true.
              updates(value)
            }}
          >
            <ToastTitle>Controlled</ToastTitle>
            <ToastClose>Close</ToastClose>
          </ToastRoot>
          <ToastViewport />
        </ToastProvider>
      )
    })
    mount(Fixture)
    await flush()
    expect(getToast()!.getAttribute('data-state')).toBe('open')

    const closeButton = Array.from(getToast()!.querySelectorAll('button')).find(
      (button) => button.textContent === 'Close',
    )!
    await user.click(closeButton)
    await flush()
    expect(updates).toHaveBeenCalledWith(false)
    // The parent refused, so the toast stays open.
    expect(getToast()!.getAttribute('data-state')).toBe('open')

    updates.mockClear()
    const updates2 = updates
    const Fixture2 = defineComponent(function Fixture2() {
      const open = ref(true)
      return () => (
        <ToastProvider>
          <ToastRoot
            open={open.value}
            duration={0}
            onOpenChange={(value) => {
              updates2(value)
              open.value = value
            }}
          >
            <ToastTitle>Controlled closer</ToastTitle>
            <ToastClose>Close</ToastClose>
          </ToastRoot>
          <ToastViewport />
        </ToastProvider>
      )
    })
    cleanupMounted()
    mount(Fixture2)
    await flush()
    await user.click(getToast()!.querySelector('button')!)
    await flush()
    expect(updates).toHaveBeenCalledWith(false)
    expect(getToast()).toBeNull()
  })

  it('closes on Escape, moves focus to the viewport and lets the handler prevent it', async () => {
    vi.useRealTimers()
    const user = userEvent.setup()
    const updates = vi.fn()
    mountView(() => <Basic onOpenChange={updates} />)
    await flush()
    const toast = getToast()!
    const closeButton = Array.from(toast.querySelectorAll('button')).find(
      (button) => button.textContent === 'Close',
    )!
    closeButton.focus()
    await user.keyboard('{Escape}')
    await flush()
    expect(updates).toHaveBeenCalledWith(false)
    expect(getToast()).toBeNull()
    expect(document.activeElement).toBe(
      document.querySelector('ol[tabindex="-1"]'),
    )
  })

  it('does not close on Escape when onEscapeKeyDown prevents the default', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const escape = vi.fn((event: KeyboardEvent) => event.preventDefault())
    mountView(() => <Basic onOpenChange={updates} onEscapeKeyDown={escape} />)
    await flush()
    const toast = getToast()!
    toast.focus()
    await user.keyboard('{Escape}')
    await flush()
    expect(escape).toHaveBeenCalled()
    expect(updates).not.toHaveBeenCalled()
    expect(getToast()).not.toBeNull()
  })
})

describe('Toast duration and timers', () => {
  it('dismisses after the duration and stays open for 0/Infinity', async () => {
    useShortFakeTimers()
    const updates = vi.fn()
    let mounted = mountView(() => (
      <Basic duration={1000} onOpenChange={updates} />
    ))
    await settle()
    expect(getToast()).not.toBeNull()

    await vi.advanceTimersByTimeAsync(999)
    await settle()
    expect(updates).not.toHaveBeenCalled()
    expect(getToast()).not.toBeNull()

    await vi.advanceTimersByTimeAsync(1)
    await settle()
    expect(updates).toHaveBeenCalledWith(false)
    expect(getToast()).toBeNull()

    // duration 0 is persistent
    cleanupMounted()
    updates.mockClear()
    mounted = mountView(() => <Basic duration={0} onOpenChange={updates} />)
    await settle()
    await vi.advanceTimersByTimeAsync(20000)
    await settle()
    expect(getToast()).not.toBeNull()
    expect(updates).not.toHaveBeenCalled()

    // Infinity is persistent as well
    cleanupMounted()
    mountView(() => (
      <Basic duration={Number.POSITIVE_INFINITY} onOpenChange={updates} />
    ))
    await settle()
    await vi.advanceTimersByTimeAsync(20000)
    await settle()
    expect(getToast()).not.toBeNull()
    expect(updates).not.toHaveBeenCalled()
  })

  it('lets ToastRoot duration override the provider duration', async () => {
    useShortFakeTimers()
    const updates = vi.fn()
    mountView(() => (
      <Basic duration={400} providerDuration={5000} onOpenChange={updates} />
    ))
    await settle()
    await vi.advanceTimersByTimeAsync(400)
    await settle()
    expect(updates).toHaveBeenCalledWith(false)
  })

  it('falls back to the provider duration when ToastRoot has no duration', async () => {
    useShortFakeTimers()
    const updates = vi.fn()
    mountView(() => (
      <ToastProvider duration={300}>
        <ToastRoot onOpenChange={updates}>
          <ToastTitle>Provider timed</ToastTitle>
        </ToastRoot>
        <ToastViewport />
      </ToastProvider>
    ))
    await settle()
    await vi.advanceTimersByTimeAsync(299)
    await settle()
    expect(updates).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    await settle()
    expect(updates).toHaveBeenCalledWith(false)
  })

  it('clears the dismiss timer when the toast unmounts', async () => {
    useShortFakeTimers()
    const updates = vi.fn()
    let show!: { value: boolean }
    const Fixture = defineComponent(function Fixture() {
      const visible = ref(true)
      show = visible
      return () => (
        <ToastProvider>
          {visible.value ? (
            <ToastRoot duration={1000} onOpenChange={updates}>
              <ToastTitle>Timed</ToastTitle>
            </ToastRoot>
          ) : null}
          <ToastViewport />
        </ToastProvider>
      )
    })
    mount(Fixture)
    await settle()
    await vi.advanceTimersByTimeAsync(500)
    show.value = false
    await settle()
    await vi.advanceTimersByTimeAsync(5000)
    await settle()
    expect(updates).not.toHaveBeenCalled()
  })

  it('pauses on hover and resumes with the remaining time', async () => {
    useShortFakeTimers()
    const updates = vi.fn()
    const pause = vi.fn()
    const resume = vi.fn()
    mountView(() => (
      <Basic
        duration={1000}
        onOpenChange={updates}
        onPause={pause}
        onResume={resume}
      />
    ))
    await settle()
    const viewport = document.querySelector<HTMLElement>('ol')!

    await vi.advanceTimersByTimeAsync(400)
    await settle()
    viewport.dispatchEvent(new Event('pointermove'))
    await settle()
    expect(pause).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(5000)
    await settle()
    expect(getToast()).not.toBeNull()
    expect(updates).not.toHaveBeenCalled()

    viewport.dispatchEvent(new Event('pointerleave'))
    await settle()
    expect(resume).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(500)
    await settle()
    expect(getToast()).not.toBeNull()
    await vi.advanceTimersByTimeAsync(100)
    await settle()
    expect(updates).toHaveBeenCalledWith(false)
    expect(getToast()).toBeNull()
  })

  it('pauses on focus and resumes when focus leaves the viewport', async () => {
    useShortFakeTimers()
    const updates = vi.fn()
    const pause = vi.fn()
    const resume = vi.fn()
    const Fixture = defineComponent(function Fixture() {
      return () => (
        <ToastProvider duration={1000}>
          <button data-testid="outside">Outside</button>
          <ToastRoot
            duration={1000}
            onOpenChange={updates}
            onPause={pause}
            onResume={resume}
          >
            <ToastTitle>Focusable</ToastTitle>
            <ToastClose>Close</ToastClose>
          </ToastRoot>
          <ToastViewport />
        </ToastProvider>
      )
    })
    mount(Fixture)
    await settle()
    const toast = getToast()!
    const closeButton = toast.querySelector<HTMLButtonElement>('button')!

    await vi.advanceTimersByTimeAsync(300)
    await settle()
    closeButton.focus()
    await settle()
    expect(pause).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(5000)
    await settle()
    expect(getToast()).not.toBeNull()

    closeButton.blur()
    await settle()
    expect(resume).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(700)
    await settle()
    expect(updates).toHaveBeenCalledWith(false)
    expect(getToast()).toBeNull()
  })

  it('ignores hover pause when disableHoverPause is set, but still pauses on focus', async () => {
    useShortFakeTimers()
    const updates = vi.fn()
    const pause = vi.fn()
    mountView(() => (
      <ToastProvider duration={1000} disableHoverPause>
        <ToastRoot duration={1000} onOpenChange={updates} onPause={pause}>
          <ToastTitle>Hover disabled</ToastTitle>
        </ToastRoot>
        <ToastViewport />
      </ToastProvider>
    ))
    await settle()
    const viewport = document.querySelector<HTMLElement>('ol')!
    viewport.dispatchEvent(new Event('pointermove'))
    await settle()
    expect(pause).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1000)
    await settle()
    expect(updates).toHaveBeenCalledWith(false)
    expect(getToast()).toBeNull()

    cleanupMounted()
    updates.mockClear()
    pause.mockClear()
    const Fixture = defineComponent(function Fixture() {
      return () => (
        <ToastProvider duration={1000} disableHoverPause>
          <ToastRoot duration={1000} onOpenChange={updates} onPause={pause}>
            <ToastTitle>Focus still pauses</ToastTitle>
            <ToastClose>Close</ToastClose>
          </ToastRoot>
          <ToastViewport />
        </ToastProvider>
      )
    })
    mount(Fixture)
    await settle()
    getToast()!.querySelector<HTMLButtonElement>('button')!.focus()
    await settle()
    expect(pause).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(5000)
    await settle()
    expect(getToast()).not.toBeNull()
    expect(updates).not.toHaveBeenCalled()
  })
})

describe('ToastProvider ordering and limit', () => {
  it('stacks newest first and marks older toasts beyond limit as limited/inert', async () => {
    vi.useRealTimers()
    const user = userEvent.setup()
    mountView(() => (
      <ToastProvider limit={1}>
        <ToastRoot duration={0}>
          <ToastTitle>First</ToastTitle>
          <ToastClose>Close first</ToastClose>
        </ToastRoot>
        <ToastRoot duration={0}>
          <ToastTitle>Second</ToastTitle>
          <ToastClose>Close second</ToastClose>
        </ToastRoot>
        <ToastViewport />
      </ToastProvider>
    ))
    await flush()

    const first = getToastByText('First')!
    const second = getToastByText('Second')!
    expect(first).not.toBeNull()
    expect(second).not.toBeNull()

    // Newest toast is at index 0; the older one is limited and inert.
    expect(second.style.getPropertyValue('--reka-toast-index')).toBe('0')
    expect(second.hasAttribute('data-limited')).toBe(false)
    expect(second.hasAttribute('inert')).toBe(false)
    expect(first.style.getPropertyValue('--reka-toast-index')).toBe('1')
    expect(first.hasAttribute('data-limited')).toBe(true)
    expect(first.hasAttribute('inert')).toBe(true)

    // Closing the newest one promotes the older toast out of the limit.
    await user.click(
      Array.from(second.querySelectorAll('button')).find(
        (button) => button.textContent === 'Close second',
      )!,
    )
    await flush()
    expect(getToastByText('Second')).toBeNull()
    const firstAfter = getToastByText('First')!
    expect(firstAfter.style.getPropertyValue('--reka-toast-index')).toBe('0')
    expect(firstAfter.hasAttribute('data-limited')).toBe(false)
    expect(firstAfter.hasAttribute('inert')).toBe(false)
  })

  it('exposes the newest toast first in the manager and keeps an explicit id unique', async () => {
    const manager = createToastManager()
    let api: UseToastManagerReturn | undefined
    const List = defineComponent(function List() {
      const toastApi = useToastManager()
      api = toastApi
      return () => (
        <>
          {toastApi.toasts.value.map((toast) => (
            <ToastRoot key={toast.id} toast={toast}>
              <ToastTitle />
            </ToastRoot>
          ))}
          <ToastViewport />
        </>
      )
    })
    const Root = defineComponent(function Root() {
      return () => (
        <ToastProvider toastManager={manager} duration={0}>
          <List />
        </ToastProvider>
      )
    })
    mount(Root)
    await flush()

    manager.add({ id: 'alpha', title: 'Alpha', duration: 0 })
    await flush()
    manager.add({ id: 'beta', title: 'Beta', duration: 0 })
    await flush()
    expect(api!.toasts.value.map((toast) => toast.id)).toEqual([
      'beta',
      'alpha',
    ])
    expect(
      getToastByText('Alpha')!.style.getPropertyValue('--reka-toast-index'),
    ).toBe('1')
    expect(
      getToastByText('Beta')!.style.getPropertyValue('--reka-toast-index'),
    ).toBe('0')

    // Adding with an existing id updates in place instead of adding another toast;
    // the updated toast keeps its place in the list.
    manager.add({ id: 'alpha', title: 'Alpha updated', duration: 0 })
    await flush()
    expect(api!.toasts.value.map((toast) => toast.id)).toEqual([
      'beta',
      'alpha',
    ])
    expect(api!.toasts.value.find((toast) => toast.id === 'alpha')!.title).toBe(
      'Alpha updated',
    )
    expect(document.querySelectorAll('[data-swipe-direction]')).toHaveLength(2)
    expect(getToastByText('Alpha updated')).not.toBeNull()

    manager.close('alpha')
    await flush()
    expect(api!.toasts.value.map((toast) => toast.id)).toEqual(['beta'])
    expect(getToastByText('Alpha updated')).toBeNull()
  })

  it('delivers toasts added to a manager before the provider mounts', async () => {
    const manager = createToastManager()
    manager.add({ id: 'early', title: 'Early bird', duration: 0 })
    let api: UseToastManagerReturn | undefined
    const List = defineComponent(function List() {
      const toastApi = useToastManager()
      api = toastApi
      return () => (
        <>
          {toastApi.toasts.value.map((toast) => (
            <ToastRoot key={toast.id} toast={toast}>
              <ToastTitle />
            </ToastRoot>
          ))}
          <ToastViewport />
        </>
      )
    })
    const Root = defineComponent(function Root() {
      return () => (
        <ToastProvider toastManager={manager} duration={0}>
          <List />
        </ToastProvider>
      )
    })
    mount(Root)
    await flush()
    expect(api!.toasts.value.map((toast) => toast.id)).toEqual(['early'])
    expect(getToastByText('Early bird')).not.toBeNull()
  })

  it('calls onClose and onRemove for managed toasts', async () => {
    const manager = createToastManager()
    const onClose = vi.fn()
    const onRemove = vi.fn()
    const List = defineComponent(function List() {
      const toastApi = useToastManager()
      return () => (
        <>
          {toastApi.toasts.value.map((toast) => (
            <ToastRoot key={toast.id} toast={toast}>
              <ToastTitle />
            </ToastRoot>
          ))}
          <ToastViewport />
        </>
      )
    })
    const Root = defineComponent(function Root() {
      return () => (
        <ToastProvider toastManager={manager} duration={0}>
          <List />
        </ToastProvider>
      )
    })
    mount(Root)
    await flush()
    manager.add({ title: 'Lifecycle', duration: 0, onClose, onRemove })
    await flush()
    expect(getToast()).not.toBeNull()
    manager.close()
    await flush()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onRemove).toHaveBeenCalledTimes(1)
    expect(getToast()).toBeNull()
  })

  it('turns a promise toast from loading into success', async () => {
    const manager = createToastManager()
    const List = defineComponent(function List() {
      const toastApi = useToastManager()
      return () => (
        <>
          {toastApi.toasts.value.map((toast) => (
            <ToastRoot key={toast.id} toast={toast}>
              <ToastTitle />
              <ToastDescription />
            </ToastRoot>
          ))}
          <ToastViewport />
        </>
      )
    })
    const Root = defineComponent(function Root() {
      return () => (
        <ToastProvider toastManager={manager} duration={0}>
          <List />
        </ToastProvider>
      )
    })
    mount(Root)
    await flush()

    let resolve!: (value: string) => void
    const promise = new Promise<string>((res) => {
      resolve = res
    })
    const result = manager.promise(promise, {
      loading: { title: 'Saving' },
      success: (value) => ({ title: 'Saved', description: value }),
      error: 'Failed',
    })
    await flush()
    expect(getToast()!.getAttribute('data-status')).toBe('loading')
    expect(getToast()!.textContent).toContain('Saving')

    // A loading toast is never dismissed automatically, even with a duration.
    resolve('document')
    await expect(result).resolves.toBe('document')
    await flush()
    expect(getToast()!.getAttribute('data-status')).toBe('success')
    expect(getToast()!.textContent).toContain('Saved')
    expect(getToast()!.textContent).toContain('document')
  })
})

describe('ToastAction and ToastClose', () => {
  it('runs the action and closes by default, but keeps the toast open with closeOnClick=false', async () => {
    vi.useRealTimers()
    const user = userEvent.setup()
    const updates = vi.fn()
    const action = vi.fn()
    mountView(() => <Basic onOpenChange={updates} onActionClick={action} />)
    await flush()
    const undo = Array.from(getToast()!.querySelectorAll('button')).find(
      (button) => button.textContent === 'Undo',
    )!
    await user.click(undo)
    await flush()
    expect(action).toHaveBeenCalledTimes(1)
    expect(updates).toHaveBeenCalledWith(false)
    expect(getToast()).toBeNull()

    cleanupMounted()
    updates.mockClear()
    action.mockClear()
    mountView(() => (
      <Basic
        onOpenChange={updates}
        onActionClick={action}
        closeOnClick={false}
      />
    ))
    await flush()
    const undo2 = Array.from(getToast()!.querySelectorAll('button')).find(
      (button) => button.textContent === 'Undo',
    )!
    await user.click(undo2)
    await flush()
    expect(action).toHaveBeenCalledTimes(1)
    expect(updates).not.toHaveBeenCalled()
    expect(getToast()).not.toBeNull()
  })

  it('renders managed titles, descriptions and action labels from the toast object', async () => {
    vi.useRealTimers()
    const user = userEvent.setup()
    const manager = createToastManager()
    const onAction = vi.fn()
    const List = defineComponent(function List() {
      const toastApi = useToastManager()
      return () => (
        <>
          {toastApi.toasts.value.map((toast) => (
            <ToastRoot key={toast.id} toast={toast}>
              <ToastTitle />
              <ToastDescription />
              <ToastAction />
              <ToastClose>Dismiss</ToastClose>
            </ToastRoot>
          ))}
          <ToastViewport />
        </>
      )
    })
    const Root = defineComponent(function Root() {
      return () => (
        <ToastProvider toastManager={manager} duration={0}>
          <List />
        </ToastProvider>
      )
    })
    mount(Root)
    await flush()
    manager.add({
      title: 'Managed title',
      description: 'Managed description',
      duration: 0,
      actionProps: {
        label: 'Managed action',
        altText: 'Run the managed action',
        onClick: onAction,
      },
    })
    await flush()
    const toast = getToast()!
    expect(toast.textContent).toContain('Managed title')
    expect(toast.textContent).toContain('Managed description')
    const action = Array.from(toast.querySelectorAll('button')).find(
      (button) => button.textContent === 'Managed action',
    )!
    expect(action.getAttribute('data-reka-toast-announce-alt')).toBe(
      'Run the managed action',
    )
    await user.click(action)
    await flush()
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(getToast()).toBeNull()
  })
})

describe('Toast swipe, hotkey and portal', () => {
  it('focuses the viewport with the F8 hotkey and supports custom hotkeys', async () => {
    vi.useRealTimers()
    const Fixture = defineComponent(function Fixture() {
      return () => (
        <ToastProvider>
          <ToastRoot duration={0}>
            <ToastTitle>Hotkey</ToastTitle>
          </ToastRoot>
          <ToastViewport hotkey={['altKey', 'KeyT']} />
        </ToastProvider>
      )
    })
    mount(Fixture)
    await flush()
    const viewport = document.querySelector<HTMLElement>('ol')!

    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'F8', code: 'F8' }),
    )
    expect(document.activeElement).not.toBe(viewport)

    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 't', code: 'KeyT' }),
    )
    expect(document.activeElement).not.toBe(viewport)
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 't', code: 'KeyT', altKey: true }),
    )
    expect(document.activeElement).toBe(viewport)
  })

  it('focuses the viewport with the default F8 hotkey and renders focus proxies', async () => {
    vi.useRealTimers()
    mountView(() => <Basic />)
    await flush()
    const viewport = document.querySelector<HTMLElement>('ol')!
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'F8', code: 'F8' }),
    )
    expect(document.activeElement).toBe(viewport)

    const proxies = Array.from(
      document.querySelectorAll<HTMLElement>('[tabindex="0"]'),
    ).filter((element) => element.style.position === 'fixed')
    expect(proxies).toHaveLength(2)
    for (const proxy of proxies)
      expect(proxy.getAttribute('aria-hidden')).toBeNull()
  })

  it('closes with a swipe past the threshold and reports swipe callbacks', async () => {
    vi.useRealTimers()
    const updates = vi.fn()
    const swipeStart = vi.fn()
    const swipeMove = vi.fn()
    const swipeEnd = vi.fn()
    mountView(() => (
      <ToastProvider swipeDirection="right" swipeThreshold={50}>
        <ToastRoot
          duration={0}
          onOpenChange={updates}
          onSwipeStart={swipeStart}
          onSwipeMove={swipeMove}
          onSwipeEnd={swipeEnd}
        >
          <ToastTitle>Swipe me</ToastTitle>
        </ToastRoot>
        <ToastViewport />
      </ToastProvider>
    ))
    await flush()
    const toast = getToast()!

    const pointerEvent = (type: string, clientX: number) =>
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        pointerId: 1,
        pointerType: 'mouse',
        clientX,
        clientY: 0,
      })

    toast.dispatchEvent(pointerEvent('pointerdown', 0))
    toast.dispatchEvent(pointerEvent('pointermove', 80))
    await flush()
    expect(swipeStart).toHaveBeenCalledTimes(1)
    expect(toast.getAttribute('data-swipe')).toBe('start')

    toast.dispatchEvent(pointerEvent('pointermove', 90))
    await flush()
    expect(swipeMove).toHaveBeenCalledTimes(1)
    expect(toast.getAttribute('data-swipe')).toBe('move')
    expect(toast.style.getPropertyValue('--reka-toast-swipe-move-x')).toBe(
      '90px',
    )

    toast.dispatchEvent(pointerEvent('pointerup', 90))
    await flush()
    expect(swipeEnd).toHaveBeenCalledTimes(1)
    expect(updates).toHaveBeenCalledWith(false)
    expect(getToast()).toBeNull()
  })

  it('does not swipe when disableSwipe is set', async () => {
    vi.useRealTimers()
    const swipeStart = vi.fn()
    mountView(() => (
      <ToastProvider disableSwipe>
        <ToastRoot duration={0} onSwipeStart={swipeStart}>
          <ToastTitle>No swipe</ToastTitle>
        </ToastRoot>
        <ToastViewport />
      </ToastProvider>
    ))
    await flush()
    const toast = getToast()!
    toast.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        button: 0,
        clientX: 0,
        clientY: 0,
        pointerId: 1,
      }),
    )
    toast.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: 100,
        clientY: 0,
        pointerId: 1,
      }),
    )
    await flush()
    expect(swipeStart).not.toHaveBeenCalled()
    expect(toast.hasAttribute('data-swipe')).toBe(false)
  })

  it('portals provider content through ToastPortal and renders the toast in the viewport', async () => {
    vi.useRealTimers()
    const target = document.createElement('div')
    target.id = 'toast-portal-target'
    document.body.appendChild(target)
    const { host } = mountView(() => (
      <ToastProvider>
        <ToastPortal to="#toast-portal-target">
          <div data-testid="portaled-provider-content">
            <ToastRoot duration={0}>
              <ToastTitle>Portaled</ToastTitle>
            </ToastRoot>
            <ToastViewport />
          </div>
        </ToastPortal>
      </ToastProvider>
    ))
    await flush()
    expect(
      target.querySelector('[data-testid="portaled-provider-content"]'),
    ).not.toBeNull()
    expect(
      host.querySelector('[data-testid="portaled-provider-content"]'),
    ).toBeNull()
    expect(getToast()!.textContent).toContain('Portaled')
    expect(getToast()!.closest('#toast-portal-target')).toBe(target)
  })

  it('renders an anchored toast inline through ToastPositioner with an arrow', async () => {
    vi.useRealTimers()
    const manager = createToastManager()
    const anchor = document.createElement('button')
    anchor.textContent = 'Anchor'
    document.body.appendChild(anchor)
    const List = defineComponent(function List() {
      const toastApi = useToastManager()
      return () => (
        <>
          {toastApi.toasts.value.map((toast) => (
            <ToastPositioner key={toast.id} toast={toast} sideOffset={8}>
              <ToastRoot toast={toast} as="div">
                <ToastTitle />
                <ToastArrow />
              </ToastRoot>
            </ToastPositioner>
          ))}
          <ToastViewport as="div" />
        </>
      )
    })
    const Root = defineComponent(function Root() {
      return () => (
        <ToastProvider toastManager={manager} duration={0}>
          <List />
        </ToastProvider>
      )
    })
    mount(Root)
    await flush()
    manager.add({ title: 'Anchored', duration: 0, positionerProps: { anchor } })
    await flush()

    const toast = getToast()!
    expect(toast.textContent).toContain('Anchored')
    // Positioned toasts stay inline inside the popper instead of teleporting.
    expect(toast.closest('[data-side]')).not.toBeNull()
    expect(toast.querySelector('svg')).not.toBeNull()
  })
})
