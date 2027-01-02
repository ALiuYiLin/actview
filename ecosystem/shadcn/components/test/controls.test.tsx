import { afterEach, describe, expect, it } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AlertDialog as AlertDialogFromRoot,
  Checkbox,
  CheckboxIndicator,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  PinInput,
  PinInputGroup,
  PinInputSeparator,
  PinInputSlot,
  RadioGroup,
  RadioGroupIndicator,
  RadioGroupItem,
  Slider,
  SliderRange,
  SliderThumb,
  SliderTrack,
  Switch,
  SwitchThumb,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from '@actview/shadcn'
import { AlertDialog as AlertDialogFromSubpath } from '@actview/shadcn/alert-dialog'
import { Switch as SwitchFromSubpath } from '@actview/shadcn/switch'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

describe('disclosure and selection controls', () => {
  it('exposes new component families through wildcard subpath imports', () => {
    expect(SwitchFromSubpath).toBe(Switch)
    expect(AlertDialogFromSubpath).toBe(AlertDialogFromRoot)
  })

  it('opens and closes Accordion content through its trigger', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Accordion type="single" collapsible>
        <AccordionItem value="shipping">
          <AccordionTrigger>配送说明</AccordionTrigger>
          <AccordionContent>工作日内发货。</AccordionContent>
        </AccordionItem>
      </Accordion>
    ))
    await flush()

    const root = host.querySelector('.sd-accordion')!
    const trigger = host.querySelector<HTMLButtonElement>(
      '.sd-accordion-trigger',
    )!
    expect(root.getAttribute('data-slot')).toBe('accordion')
    expect(trigger.getAttribute('data-state')).toBe('closed')
    expect(host.querySelector('.sd-accordion-content')).toBeNull()

    await user.click(trigger)
    await flush()
    const content = host.querySelector<HTMLElement>('.sd-accordion-content')!
    expect(content.getAttribute('data-state')).toBe('open')
    expect(content.getAttribute('data-slot')).toBe('accordion-content')
    expect(content.textContent).toContain('工作日内发货。')

    await user.click(trigger)
    await flush()
    expect(host.querySelector('.sd-accordion-content')).toBeNull()
  })

  it('toggles Collapsible content with slots and merged classes', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Collapsible>
        <CollapsibleTrigger class="custom-trigger">高级设置</CollapsibleTrigger>
        <CollapsibleContent>隐藏内容</CollapsibleContent>
      </Collapsible>
    ))
    await flush()
    const trigger = host.querySelector<HTMLButtonElement>(
      '.sd-collapsible-trigger',
    )!
    expect(trigger.classList.contains('custom-trigger')).toBe(true)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')

    await user.click(trigger)
    await flush()
    const content = host.querySelector('.sd-collapsible-content')!
    expect(content.getAttribute('data-slot')).toBe('collapsible-content')
    expect(content.getAttribute('data-state')).toBe('open')
    expect(content.textContent).toBe('隐藏内容')
  })

  it('Checkbox updates state and mounts its indicator', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Checkbox aria-label="接收更新" class="custom-checkbox">
        <CheckboxIndicator>✓</CheckboxIndicator>
      </Checkbox>
    ))
    const checkbox = host.querySelector<HTMLButtonElement>('.sd-checkbox')!
    expect(checkbox.getAttribute('role')).toBe('checkbox')
    expect(checkbox.classList.contains('custom-checkbox')).toBe(true)
    expect(checkbox.getAttribute('aria-checked')).toBe('false')
    expect(host.querySelector('.sd-checkbox-indicator')).toBeNull()

    await user.click(checkbox)
    await flush()
    expect(checkbox.getAttribute('aria-checked')).toBe('true')
    expect(checkbox.getAttribute('data-state')).toBe('checked')
    expect(host.querySelector('.sd-checkbox-indicator')!.textContent).toBe('✓')
  })

  it('Switch reflects checked state and thumb slot', async () => {
    const user = userEvent.setup()
    const enabled = ref(false)
    const { host } = mountView(() => (
      <Switch
        aria-label="通知"
        modelValue={enabled.value}
        onUpdateModelValue={(next: boolean) => {
          enabled.value = next
        }}
      >
        <SwitchThumb class="custom-thumb" />
      </Switch>
    ))
    const sw = host.querySelector<HTMLButtonElement>('.sd-switch')!
    expect(sw.getAttribute('role')).toBe('switch')
    expect(sw.getAttribute('data-state')).toBe('unchecked')
    expect(
      host
        .querySelector('.sd-switch-thumb')!
        .classList.contains('custom-thumb'),
    ).toBe(true)

    await user.click(sw)
    await flush()
    expect(enabled.value).toBe(true)
    expect(sw.getAttribute('data-state')).toBe('checked')
    expect(
      host.querySelector('.sd-switch-thumb')!.getAttribute('data-state'),
    ).toBe('checked')
  })

  it('RadioGroup selects a single option', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <RadioGroup defaultValue="a">
        <RadioGroupItem value="a" aria-label="A">
          <RadioGroupIndicator />
        </RadioGroupItem>
        <RadioGroupItem value="b" aria-label="B" class="radio-b">
          <RadioGroupIndicator />
        </RadioGroupItem>
      </RadioGroup>
    ))
    await flush()
    const radios = host.querySelectorAll<HTMLButtonElement>(
      '.sd-radio-group-item',
    )
    expect(
      host.querySelector('.sd-radio-group')!.getAttribute('data-slot'),
    ).toBe('radio-group')
    expect(radios[0].getAttribute('aria-checked')).toBe('true')
    expect(radios[1].classList.contains('radio-b')).toBe(true)
    expect(host.querySelectorAll('.sd-radio-group-indicator')).toHaveLength(1)

    await user.click(radios[1])
    await flush()
    expect(radios[0].getAttribute('aria-checked')).toBe('false')
    expect(radios[1].getAttribute('aria-checked')).toBe('true')
    expect(host.querySelectorAll('.sd-radio-group-indicator')).toHaveLength(1)
  })

  it('Tabs switches panels and exposes tab slots', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="settings">设置</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">概览内容</TabsContent>
        <TabsContent value="settings">设置内容</TabsContent>
      </Tabs>
    ))
    await flush()
    const triggers =
      host.querySelectorAll<HTMLButtonElement>('.sd-tabs-trigger')
    const panels = host.querySelectorAll<HTMLElement>('.sd-tabs-content')
    expect(host.querySelector('.sd-tabs')!.getAttribute('data-slot')).toBe(
      'tabs',
    )
    expect(triggers[0].getAttribute('aria-selected')).toBe('true')
    expect(panels[1].hidden).toBe(true)

    await user.click(triggers[1])
    await flush()
    expect(triggers[1].getAttribute('aria-selected')).toBe('true')
    expect(panels[1].hidden).toBe(false)
    expect(panels[0].hidden).toBe(true)
  })
})

describe('toggle, slider and pin input', () => {
  it('Toggle exposes variant/size hooks and toggles pressed state', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Toggle variant="outline" size="lg" class="custom-toggle">
        加粗
      </Toggle>
    ))
    const button = host.querySelector<HTMLButtonElement>('.sd-toggle')!
    expect(button.getAttribute('data-slot')).toBe('toggle')
    expect(button.getAttribute('data-variant')).toBe('outline')
    expect(button.getAttribute('data-size')).toBe('lg')
    expect(button.classList.contains('custom-toggle')).toBe(true)
    expect(button.getAttribute('aria-pressed')).toBe('false')

    await user.click(button)
    await flush()
    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(button.getAttribute('data-state')).toBe('on')
  })

  it('ToggleGroup forwards group variant and size to its items', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <ToggleGroup type="single" variant="outline" size="sm">
        <ToggleGroupItem value="left">左</ToggleGroupItem>
        <ToggleGroupItem value="center">中</ToggleGroupItem>
      </ToggleGroup>
    ))
    await flush()
    const group = host.querySelector('.sd-toggle-group')!
    const items = host.querySelectorAll<HTMLButtonElement>(
      '.sd-toggle-group-item',
    )
    expect(group.getAttribute('data-variant')).toBe('outline')
    expect(group.getAttribute('data-size')).toBe('sm')
    expect(items).toHaveLength(2)

    await user.click(items[1])
    await flush()
    expect(items[1].getAttribute('aria-pressed')).toBe('true')
    expect(items[0].getAttribute('aria-pressed')).toBe('false')
  })

  it('Slider updates value from the keyboard and uses all part slots', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Slider defaultValue={[40]} min={0} max={100} step={5}>
        <SliderTrack>
          <SliderRange />
          <SliderThumb aria-label="音量" />
        </SliderTrack>
      </Slider>
    ))
    await flush()
    const slider = host.querySelector('.sd-slider')!
    expect(slider.getAttribute('data-slot')).toBe('slider')
    expect(
      host.querySelector('.sd-slider-track')!.getAttribute('data-slot'),
    ).toBe('slider-track')
    expect(
      host.querySelector('.sd-slider-range')!.getAttribute('data-slot'),
    ).toBe('slider-range')
    const thumb = host.querySelector<HTMLElement>('[role="slider"]')!
    expect(thumb.classList.contains('sd-slider-thumb')).toBe(true)
    expect(thumb.getAttribute('aria-valuenow')).toBe('40')

    thumb.focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('45')
  })

  it('PinInput fills slots and exposes grouping and separator slots', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <PinInput placeholder="*">
        <PinInputGroup>
          <PinInputSlot index={0} />
          <PinInputSlot index={1} />
          <PinInputSeparator />
          <PinInputSlot index={2} />
          <PinInputSlot index={3} />
        </PinInputGroup>
      </PinInput>
    ))
    await flush()
    const root = host.querySelector('.sd-pin-input')!
    expect(root.getAttribute('data-slot')).toBe('pin-input')
    expect(
      host.querySelector('.sd-pin-input-group')!.getAttribute('data-slot'),
    ).toBe('pin-input-group')
    expect(host.querySelector('.sd-pin-input-separator')!.textContent).toBe('–')
    const inputs = Array.from(
      host.querySelectorAll<HTMLInputElement>('.sd-pin-input-slot'),
    )
    expect(inputs).toHaveLength(4)

    await user.click(inputs[0])
    await user.keyboard('1234')
    await flush()
    expect(inputs.map((input) => input.value)).toEqual(['1', '2', '3', '4'])
  })
})
