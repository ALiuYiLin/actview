import { createApp, defineComponent, nextTick } from 'actview'

interface MountedApp {
  host: HTMLElement
  app: ReturnType<typeof createApp>
}

const mounted: MountedApp[] = []
let hostSequence = 0

export function mount(component: any): {
  host: HTMLElement
  app: ReturnType<typeof createApp>
} {
  const host = document.createElement('div')
  host.id = `reka-ui-test-host-${hostSequence++}`
  document.body.appendChild(host)
  const app = createApp(component)
  app.mount(`#${host.id}`)
  mounted.push({ host, app })
  return { host, app }
}

/**
 * Mount a plain view function. Test files use this for concise inline views so
 * they do not depend on the test compiler wrapping arrow functions.
 */
export function mountView(view: () => any): {
  host: HTMLElement
  app: ReturnType<typeof createApp>
} {
  return mount(
    defineComponent(function TestFixture() {
      return view
    }, 'TestFixture'),
  )
}

export async function flush(): Promise<void> {
  await nextTick()
  await new Promise<void>((resolve) => setTimeout(resolve, 0))
  await nextTick()
}

export function cleanupMounted(): void {
  while (mounted.length > 0) {
    const entry = mounted.pop()!
    try {
      entry.app.unmount()
    } catch {
      // A failed assertion may already have detached the fixture.
    }
    entry.host.remove()
  }
  document.body.innerHTML = ''
  document.body.removeAttribute('style')
}
