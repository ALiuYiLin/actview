import { afterEach, describe, expect, it } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '@actview/reka-ui/dialog'
import { CheckboxIndicator, CheckboxRoot } from '@actview/reka-ui/checkbox'
import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

describe('scoped style integration', () => {
  it('binds scopedId to the DOM root of Dialog parts', async () => {
    const user = userEvent.setup()
    mountView(() => (
      <DialogRoot>
        <DialogTrigger scopedId="data-v-trigger">Open</DialogTrigger>
        <DialogPortal disabled>
          <DialogOverlay scopedId="data-v-overlay" />
          <DialogContent scopedId="data-v-content">
            <DialogTitle scopedId="data-v-title">Title</DialogTitle>
            <DialogDescription scopedId="data-v-description">
              Description
            </DialogDescription>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    ))
    await flush()
    const trigger = document.querySelector<HTMLElement>(
      '[aria-haspopup="dialog"]',
    )!
    expect(trigger.hasAttribute('data-v-trigger')).toBe(true)
    expect(trigger.hasAttribute('scopedId')).toBe(false)

    await user.click(trigger)
    await flush()
    const content = document.querySelector<HTMLElement>('[role="dialog"]')!
    expect(content.hasAttribute('data-v-content')).toBe(true)
    expect(content.hasAttribute('scopedId')).toBe(false)
    expect(content.querySelector('h2')?.hasAttribute('data-v-title')).toBe(true)
    expect(content.querySelector('p')?.hasAttribute('data-v-description')).toBe(
      true,
    )
    expect(document.querySelector('[data-v-overlay]')).not.toBeNull()
  })

  it('binds scopedId for Tabs and Checkbox parts', async () => {
    const user = userEvent.setup()
    mountView(() => (
      <div>
        <TabsRoot scopedId="data-v-tabs-root" defaultValue="one">
          <TabsList scopedId="data-v-tabs-list">
            <TabsTrigger scopedId="data-v-tabs-trigger" value="one">
              One
            </TabsTrigger>
          </TabsList>
          <TabsContent scopedId="data-v-tabs-content" value="one">
            Content
          </TabsContent>
        </TabsRoot>
        <CheckboxRoot scopedId="data-v-checkbox" aria-label="Check">
          <CheckboxIndicator scopedId="data-v-indicator">✓</CheckboxIndicator>
        </CheckboxRoot>
      </div>
    ))
    await flush()
    expect(
      document
        .querySelector('[role="tablist"]')
        ?.hasAttribute('data-v-tabs-list'),
    ).toBe(true)
    expect(
      document
        .querySelector('[role="tab"]')
        ?.hasAttribute('data-v-tabs-trigger'),
    ).toBe(true)
    expect(
      document
        .querySelector('[role="tabpanel"]')
        ?.hasAttribute('data-v-tabs-content'),
    ).toBe(true)
    expect(
      document
        .querySelector('[role="tabpanel"]')
        ?.parentElement?.hasAttribute('data-v-tabs-root'),
    ).toBe(true)
    expect(
      document
        .querySelector('[role="checkbox"]')
        ?.hasAttribute('data-v-checkbox'),
    ).toBe(true)
    expect(document.querySelector('[data-v-indicator]')).toBeNull()

    await user.click(document.querySelector<HTMLElement>('[role="checkbox"]')!)
    await flush()
    expect(document.querySelector('[data-v-indicator]')).not.toBeNull()
  })

  it('applies scopedId through asChild without leaking the helper prop', () => {
    mountView(() => (
      <DialogRoot>
        <DialogTrigger asChild scopedId="data-v-merge">
          <button data-testid="native-trigger">Open</button>
        </DialogTrigger>
        <DialogPortal disabled>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    ))
    const trigger = document.querySelector<HTMLElement>(
      '[data-testid="native-trigger"]',
    )!
    expect(trigger.hasAttribute('data-v-merge')).toBe(true)
    expect(trigger.hasAttribute('scopedId')).toBe(false)
  })
})
