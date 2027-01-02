import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function BasicTabs(props: {
  activationMode?: 'automatic' | 'manual'
  dir?: 'ltr' | 'rtl'
  unmountOnHide?: boolean
  onUpdate?: (value: string | number) => void
}) {
  return (
    <TabsRoot
      defaultValue="overview"
      activationMode={props.activationMode}
      dir={props.dir}
      unmountOnHide={props.unmountOnHide}
      onUpdateModelValue={props.onUpdate}
    >
      <TabsList aria-label="Sections">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger
          value="analytics"
          disabled={props.activationMode === 'manual'}
        >
          Analytics
        </TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content</TabsContent>
      <TabsContent value="analytics">Analytics content</TabsContent>
      <TabsContent value="settings">Settings content</TabsContent>
    </TabsRoot>
  )
}

describe('Tabs', () => {
  it('links tabs and panels and switches on click', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <BasicTabs />)
    await flush()
    const triggers = Array.from(
      host.querySelectorAll<HTMLElement>('[role="tab"]'),
    )
    const panels = Array.from(
      host.querySelectorAll<HTMLElement>('[role="tabpanel"]'),
    )
    const list = host.querySelector<HTMLElement>('[role="tablist"]')!

    expect(list.getAttribute('aria-orientation')).toBe('horizontal')
    expect(triggers).toHaveLength(3)
    expect(panels).toHaveLength(3)
    expect(triggers[0].getAttribute('aria-selected')).toBe('true')
    expect(triggers[1].getAttribute('aria-selected')).toBe('false')
    expect(triggers[0].getAttribute('aria-controls')).toBe(panels[0].id)
    expect(panels[0].getAttribute('aria-labelledby')).toBe(triggers[0].id)
    expect(panels[0].hidden).toBe(false)
    expect(panels[1].hidden).toBe(true)
    expect(panels[0].textContent).toContain('Overview content')
    expect(panels[1].textContent).toBe('')

    await user.click(triggers[1])
    await flush()

    expect(triggers[1].getAttribute('aria-selected')).toBe('true')
    expect(triggers[0].getAttribute('aria-selected')).toBe('false')
    expect(panels[1].hidden).toBe(false)
    expect(panels[0].hidden).toBe(true)
    expect(panels[1].textContent).toContain('Analytics content')
    expect(triggers[1].tabIndex).toBe(0)
    expect(triggers[0].tabIndex).toBe(-1)
  })

  it('reports one update per click and supports controlled state', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function App() {
      const value = ref('overview')
      return (
        <TabsRoot
          modelValue={value.value}
          onUpdateModelValue={(next) => {
            changes(next)
            value.value = String(next)
          }}
        >
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">A</TabsContent>
          <TabsContent value="analytics">B</TabsContent>
        </TabsRoot>
      )
    }
    const { host } = mount(App)
    const triggers = host.querySelectorAll<HTMLElement>('[role="tab"]')

    await user.click(triggers[1])
    await flush()
    expect(changes).toHaveBeenCalledTimes(1)
    expect(changes).toHaveBeenCalledWith('analytics')
    expect(triggers[1].getAttribute('aria-selected')).toBe('true')
  })

  it('activates on arrow focus in automatic mode and wraps at the end', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <BasicTabs />)
    const triggers = Array.from(
      host.querySelectorAll<HTMLElement>('[role="tab"]'),
    )
    triggers[0].focus()

    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.activeElement).toBe(triggers[1])
    expect(triggers[1].getAttribute('aria-selected')).toBe('true')

    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.activeElement).toBe(triggers[2])
    expect(triggers[2].getAttribute('aria-selected')).toBe('true')

    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.activeElement).toBe(triggers[0])
    expect(triggers[0].getAttribute('aria-selected')).toBe('true')
  })

  it('moves focus without activation in manual mode, then activates with Enter', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <BasicTabs activationMode="manual" onUpdate={changes} />
    ))
    const triggers = Array.from(
      host.querySelectorAll<HTMLElement>('[role="tab"]'),
    )
    triggers[0].focus()

    // BasicTabs disables the middle trigger in manual mode to exercise skipping.
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.activeElement).toBe(triggers[2])
    expect(triggers[0].getAttribute('aria-selected')).toBe('true')
    expect(triggers[2].getAttribute('aria-selected')).toBe('false')

    await user.keyboard('{Enter}')
    await flush()
    expect(triggers[2].getAttribute('aria-selected')).toBe('true')
    expect(changes).toHaveBeenCalledWith('settings')
  })

  it('skips disabled tabs and honors RTL arrow direction', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <TabsRoot defaultValue="one" dir="rtl">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two" disabled>
            Two
          </TabsTrigger>
          <TabsTrigger value="three">Three</TabsTrigger>
        </TabsList>
        <TabsContent value="one">One content</TabsContent>
        <TabsContent value="two">Two content</TabsContent>
        <TabsContent value="three">Three content</TabsContent>
      </TabsRoot>
    ))
    const triggers = Array.from(
      host.querySelectorAll<HTMLElement>('[role="tab"]'),
    )
    triggers[0].focus()

    await user.keyboard('{ArrowLeft}')
    await flush()
    expect(document.activeElement).toBe(triggers[2])
    expect(triggers[2].getAttribute('aria-selected')).toBe('true')

    await user.keyboard('{ArrowLeft}')
    await flush()
    expect(document.activeElement).toBe(triggers[0])
  })

  it('lets a consumer prevent a click from activating', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <TabsRoot defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger
            value="two"
            onClick={(event: MouseEvent) => event.preventDefault()}
          >
            Two
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one">One content</TabsContent>
        <TabsContent value="two">Two content</TabsContent>
      </TabsRoot>
    ))
    const triggers = host.querySelectorAll<HTMLElement>('[role="tab"]')
    await user.click(triggers[1])
    await flush()
    expect(triggers[0].getAttribute('aria-selected')).toBe('true')
    expect(triggers[1].getAttribute('aria-selected')).toBe('false')
  })

  it('supports asChild, custom ids and keeping hidden panel content mounted', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <TabsRoot defaultValue="one" unmountOnHide={false}>
        <TabsList>
          <TabsTrigger asChild value="one" class="root-trigger">
            <a data-testid="anchor-one" class="child-trigger">
              One
            </a>
          </TabsTrigger>
          <TabsTrigger value="two" id="custom-tab">
            Two
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one" id="custom-panel">
          One content
        </TabsContent>
        <TabsContent value="two">Two content</TabsContent>
      </TabsRoot>
    ))
    await flush()
    const anchor = host.querySelector<HTMLElement>(
      '[data-testid="anchor-one"]',
    )!
    const tabs = host.querySelectorAll<HTMLElement>('[role="tab"]')
    const panels = host.querySelectorAll<HTMLElement>('[role="tabpanel"]')

    expect(anchor.getAttribute('role')).toBe('tab')
    expect(anchor.classList.contains('root-trigger')).toBe(true)
    expect(anchor.classList.contains('child-trigger')).toBe(true)
    expect(tabs[0].getAttribute('aria-controls')).toBe('custom-panel')
    expect(panels[0].getAttribute('aria-labelledby')).toBe(anchor.id)
    expect(panels[1].getAttribute('aria-labelledby')).toBe('custom-tab')
    expect(panels[1].hidden).toBe(true)
    expect(panels[1].textContent).toContain('Two content')

    await user.click(tabs[1])
    await flush()
    expect(panels[1].hidden).toBe(false)
    expect(panels[0].hidden).toBe(true)
    expect(panels[0].textContent).toContain('One content')
  })

  it('passes the active value to function children', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <TabsRoot defaultValue="one">
        {({ modelValue }) => (
          <>
            <span data-testid="scope-value">{String(modelValue)}</span>
            <TabsList>
              <TabsTrigger value="one">One</TabsTrigger>
              <TabsTrigger value="two">Two</TabsTrigger>
            </TabsList>
            <TabsContent value="one">One content</TabsContent>
            <TabsContent value="two">Two content</TabsContent>
          </>
        )}
      </TabsRoot>
    ))
    expect(host.querySelector('[data-testid="scope-value"]')?.textContent).toBe(
      'one',
    )
    const triggers = host.querySelectorAll<HTMLElement>('[role="tab"]')
    await user.click(triggers[1])
    await flush()
    expect(host.querySelector('[data-testid="scope-value"]')?.textContent).toBe(
      'two',
    )
  })
})
