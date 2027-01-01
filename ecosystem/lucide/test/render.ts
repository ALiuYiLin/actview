import { afterEach } from 'vitest'
import { createApp } from 'actview'

interface Mounted {
  container: Element
  unmount: () => void
}

const mounted: Mounted[] = []

export function render(component: any): { container: Element } {
  const container = document.createElement('div')
  document.body.appendChild(container)

  const app = createApp(component)
  app.mount(container)

  const entry: Mounted = {
    container,
    unmount: () => {
      app.unmount()
      container.remove()
    },
  }
  mounted.push(entry)

  return { container }
}

export function cleanup(): void {
  for (const entry of mounted.splice(0).reverse()) {
    entry.unmount()
  }
}

afterEach(cleanup)
