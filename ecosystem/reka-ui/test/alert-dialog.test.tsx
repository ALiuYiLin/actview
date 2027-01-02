import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@actview/reka-ui/alert-dialog'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function AlertExample(props: {
  onPointerDownOutside?: (event: PointerEvent) => void
  onInteractOutside?: (event: PointerEvent | FocusEvent) => void
}) {
  return (
    <div>
      <button data-testid="outside">Outside</button>
      <AlertDialogRoot>
        <AlertDialogTrigger data-testid="trigger">Delete</AlertDialogTrigger>
        <AlertDialogPortal>
          <AlertDialogOverlay data-testid="overlay" />
          <AlertDialogContent
            data-testid="content"
            onPointerDownOutside={props.onPointerDownOutside}
            onInteractOutside={props.onInteractOutside}
          >
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone.
            </AlertDialogDescription>
            <AlertDialogAction data-testid="action">Delete</AlertDialogAction>
            <AlertDialogCancel data-testid="cancel">Cancel</AlertDialogCancel>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialogRoot>
    </div>
  )
}

async function openAlert(user: ReturnType<typeof userEvent.setup>) {
  await user.click(
    document.querySelector<HTMLElement>('[data-testid="trigger"]')!,
  )
  await flush()
}

describe('AlertDialog', () => {
  it('uses alertdialog semantics, wires title/description and focuses Cancel first', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <AlertExample />)
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')

    await openAlert(user)
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    const title = content.querySelector('h2')!
    const description = content.querySelector('p')!
    expect(content.getAttribute('role')).toBe('alertdialog')
    expect(content.getAttribute('aria-modal')).toBe('true')
    expect(content.getAttribute('aria-labelledby')).toBe(title.id)
    expect(content.getAttribute('aria-describedby')).toBe(description.id)
    expect(document.activeElement).toBe(
      content.querySelector('[data-testid="cancel"]'),
    )
    expect(document.body.style.pointerEvents).toBe('none')
  })

  it('ignores overlay clicks but still reports outside callbacks', async () => {
    const user = userEvent.setup()
    const pointer = vi.fn()
    const interact = vi.fn()
    mountView(() => (
      <AlertExample
        onPointerDownOutside={pointer}
        onInteractOutside={interact}
      />
    ))
    await openAlert(user)
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="overlay"]')!,
    )
    await flush()
    expect(pointer).toHaveBeenCalledTimes(1)
    expect(interact).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
  })

  it('closes from Cancel and Action and restores focus to the trigger', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <AlertExample />)
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!

    await openAlert(user)
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="cancel"]')!,
    )
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)

    await openAlert(user)
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="action"]')!,
    )
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('closes on Escape and allows consumers to prevent it', async () => {
    const user = userEvent.setup()
    function Prevented() {
      return (
        <AlertDialogRoot>
          <AlertDialogTrigger>Open</AlertDialogTrigger>
          <AlertDialogContent
            onEscapeKeyDown={(event) => event.preventDefault()}
          >
            <AlertDialogTitle>Title</AlertDialogTitle>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
          </AlertDialogContent>
        </AlertDialogRoot>
      )
    }
    mountView(() => <Prevented />)
    await user.click(document.querySelector('button')!)
    await flush()
    await user.keyboard('{Escape}')
    await flush()
    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull()
  })
})
