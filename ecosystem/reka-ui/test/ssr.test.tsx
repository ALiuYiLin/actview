import { describe, expect, it } from 'vitest'
import { renderToString } from 'actview'
import {
  CheckboxRoot,
  CheckboxGroupRoot,
} from '@actview/reka-ui/checkbox'
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from '@actview/reka-ui/collapsible'
import {
  AccordionContent,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from '@actview/reka-ui/accordion'
import {
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '@actview/reka-ui/dialog'
import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'
import { TabsIndicator } from '@actview/reka-ui/tabs'
import {
  RadioGroupItem,
  RadioGroupRoot,
} from '@actview/reka-ui/radio-group'
import {
  ToggleGroupItem,
  ToggleGroupRoot,
} from '@actview/reka-ui/toggle-group'
import {
  ToolbarButton,
  ToolbarRoot,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from '@actview/reka-ui/toolbar'
import {
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@actview/reka-ui/alert-dialog'
import {
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from '@actview/reka-ui/popover'
import {
  HoverCardContent,
  HoverCardRoot,
  HoverCardTrigger,
} from '@actview/reka-ui/hover-card'
import {
  TooltipContent,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from '@actview/reka-ui/tooltip'
import { AspectRatio } from '@actview/reka-ui/aspect-ratio'
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
} from '@actview/reka-ui/avatar'
import { Label } from '@actview/reka-ui/label'
import {
  ProgressIndicator,
  ProgressRoot,
} from '@actview/reka-ui/progress'
import { Separator } from '@actview/reka-ui/separator'
import { SwitchRoot, SwitchThumb } from '@actview/reka-ui/switch'
import { Toggle } from '@actview/reka-ui/toggle'
import {
  ListboxContent,
  ListboxItem,
  ListboxRoot,
} from '@actview/reka-ui/listbox'
import {
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from '@actview/reka-ui/select'
import {
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxRoot,
  ComboboxViewport,
} from '@actview/reka-ui/combobox'
import {
  AutocompleteInput,
  AutocompleteRoot,
} from '@actview/reka-ui/autocomplete'
import {
  FieldControl,
  FieldDescription,
  FieldLabel,
  FieldRoot,
} from '@actview/reka-ui/field'
import { FormRoot } from '@actview/reka-ui/form'
import {
  PinInputInput,
  PinInputRoot,
} from '@actview/reka-ui/pin-input'
import {
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
} from '@actview/reka-ui/slider'
import {
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '@actview/reka-ui/scroll-area'
import {
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
} from '@actview/reka-ui/toast'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from '@actview/reka-ui/dropdown-menu'
import {
  ContextMenuRoot,
  ContextMenuTrigger,
} from '@actview/reka-ui/context-menu'
import {
  MenubarMenu,
  MenubarRoot,
  MenubarTrigger,
} from '@actview/reka-ui/menubar'
import { VisuallyHidden } from '@actview/reka-ui/visually-hidden'

describe('@actview/reka-ui SSR smoke', () => {
  it('renders a closed Dialog trigger without a content subtree', () => {
    const html = renderToString(
      <DialogRoot>
        <DialogTrigger>Open</DialogTrigger>
        <DialogPortal>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>,
    )
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('role="dialog"')
  })

  it('renders an initially open Dialog with stable ARIA references', () => {
    const html = renderToString(
      <DialogRoot open>
        <DialogTrigger>Open</DialogTrigger>
        <DialogPortal>
          <DialogContent>
            <DialogTitle>SSR title</DialogTitle>
            <DialogDescription>SSR description</DialogDescription>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>,
    )
    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('SSR title')
    expect(html).toMatch(/aria-labelledby="([^"]+)"/)
    expect(html).toMatch(/aria-describedby="([^"]+)"/)
  })

  it('renders Tabs ids and Checkbox form metadata on the server', () => {
    const tabsHtml = renderToString(
      <TabsRoot defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
        </TabsList>
        <TabsContent value="one">One panel</TabsContent>
      </TabsRoot>,
    )
    expect(tabsHtml).toContain('role="tablist"')
    expect(tabsHtml).toContain('role="tab"')
    expect(tabsHtml).toContain('role="tabpanel"')
    expect(tabsHtml).toContain('aria-selected="true"')

    const checkboxHtml = renderToString(
      <CheckboxRoot aria-label="SSR checkbox" name="ssr" value="yes" />,
    )
    expect(checkboxHtml).toContain('role="checkbox"')
    expect(checkboxHtml).toContain('aria-checked="false"')
    expect(checkboxHtml).toContain('type="checkbox"')
    expect(checkboxHtml).toContain('name="ssr"')
  })

  it('renders batch 1 primitives and stateful controls on the server', () => {
    const html = renderToString(
      <div>
        <Label for="ssr-name">Name</Label>
        <input id="ssr-name" />
        <Separator orientation="vertical" />
        <AspectRatio ratio={2}>
          <span>Ratio</span>
        </AspectRatio>
        <VisuallyHidden>Hidden but available</VisuallyHidden>
        <ProgressRoot modelValue={30}>
          <ProgressIndicator />
        </ProgressRoot>
        <AvatarRoot>
          <AvatarImage src="https://example.test/avatar.png" alt="Ada" />
          <AvatarFallback>AL</AvatarFallback>
        </AvatarRoot>
        <Toggle aria-label="Bold">B</Toggle>
        <SwitchRoot aria-label="Airplane mode">
          <SwitchThumb />
        </SwitchRoot>
      </div>,
    )
    expect(html).toContain('for="ssr-name"')
    expect(html).toContain('aria-orientation="vertical"')
    expect(html).toContain('data-reka-aspect-ratio-wrapper')
    expect(html).toContain('padding-bottom:50%')
    expect(html).toContain('Hidden but available')
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-valuenow="30"')
    expect(html).toContain('aria-label="30%"')
    expect(html).toContain('alt="Ada"')
    expect(html).toContain('>AL</span>')
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain('role="switch"')
    expect(html).toContain('aria-checked="false"')
  })

  it('renders Collapsible and Accordion states without closed content', () => {
    const open = renderToString(
      <CollapsibleRoot open>
        <CollapsibleTrigger>Toggle</CollapsibleTrigger>
        <CollapsibleContent>SSR collapsible</CollapsibleContent>
      </CollapsibleRoot>,
    )
    expect(open).toContain('aria-expanded="true"')
    expect(open).toMatch(/aria-controls="([^"]+)"/)
    const panelId = open.match(/id="([^"]+)" data-state="open"/)?.[1]
    expect(panelId).toBeTruthy()
    expect(open).toContain(`aria-controls="${panelId}"`)
    expect(open).toContain('SSR collapsible')

    const closed = renderToString(
      <CollapsibleRoot>
        <CollapsibleTrigger>Toggle</CollapsibleTrigger>
        <CollapsibleContent>Closed SSR content</CollapsibleContent>
      </CollapsibleRoot>,
    )
    expect(closed).toContain('aria-expanded="false"')
    expect(closed).not.toContain('Closed SSR content')

    const accordion = renderToString(
      <AccordionRoot type="single" defaultValue="a" orientation="vertical">
        <AccordionItem value="a">
          <AccordionTrigger>Section A</AccordionTrigger>
          <AccordionContent>Accordion panel A</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>Section B</AccordionTrigger>
          <AccordionContent>Accordion panel B</AccordionContent>
        </AccordionItem>
      </AccordionRoot>,
    )
    expect(accordion).toContain('aria-expanded="true"')
    expect(accordion).toContain('Accordion panel A')
    expect(accordion).not.toContain('Accordion panel B')
    expect(accordion).toContain('role="region"')
    expect(accordion).toContain('data-orientation="vertical"')
  })

  it('renders exactly one server tab stop for each batch 2 roving group', () => {
    const parsed = (html: string) => {
      const container = document.createElement('div')
      container.innerHTML = html
      return container
    }

    const radio = parsed(
      renderToString(
        <RadioGroupRoot
          defaultValue="b"
          name="choice"
          required
          orientation="vertical"
        >
          <RadioGroupItem value="a">A</RadioGroupItem>
          <RadioGroupItem value="b">B</RadioGroupItem>
          <RadioGroupItem value="c">C</RadioGroupItem>
        </RadioGroupRoot>,
      ),
    )
    const radios = Array.from(
      radio.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    )
    expect(radios.map((item) => item.tabIndex)).toEqual([-1, 0, -1])
    expect(radios.map((item) => item.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
    ])
    const radioInput = radio.querySelector<HTMLInputElement>('input')!
    expect(radioInput.type).toBe('text')
    expect(radioInput.name).toBe('choice')
    expect(radioInput.value).toBe('b')
    expect(radioInput.required).toBe(true)
    expect(radio.querySelector('[role="radiogroup"]')?.getAttribute('aria-required')).toBe(
      'true',
    )

    const toggle = parsed(
      renderToString(
        <ToggleGroupRoot
          type="multiple"
          defaultValue={['center', 'right']}
          name="align"
          orientation="horizontal"
        >
          <ToggleGroupItem value="left">Left</ToggleGroupItem>
          <ToggleGroupItem value="center">Center</ToggleGroupItem>
          <ToggleGroupItem value="right">Right</ToggleGroupItem>
        </ToggleGroupRoot>,
      ),
    )
    const toggles = Array.from(
      toggle.querySelectorAll<HTMLButtonElement>('button'),
    )
    expect(toggles.map((item) => item.tabIndex)).toEqual([-1, 0, -1])
    expect(
      Array.from(toggles).map((item) => item.getAttribute('aria-pressed')),
    ).toEqual(['false', 'true', 'true'])
    expect(
      Array.from(toggle.querySelectorAll<HTMLInputElement>('input')).map(
        (input) => [input.name, input.value],
      ),
    ).toEqual([
      ['align[0]', 'center'],
      ['align[1]', 'right'],
    ])

    const toolbar = parsed(
      renderToString(
        <ToolbarRoot orientation="horizontal" aria-label="SSR toolbar">
          <ToolbarButton>First</ToolbarButton>
          <ToolbarButton disabled>Disabled</ToolbarButton>
          <ToolbarToggleGroup type="single" defaultValue="right">
            <ToolbarToggleItem value="left">Left</ToolbarToggleItem>
            <ToolbarToggleItem value="center">Center</ToolbarToggleItem>
            <ToolbarToggleItem value="right">Right</ToolbarToggleItem>
          </ToolbarToggleGroup>
        </ToolbarRoot>,
      ),
    )
    const toolbarItems = Array.from(
      toolbar.querySelectorAll<HTMLButtonElement>('[data-roving-item-id]'),
    )
    expect(toolbarItems.map((item) => item.tabIndex)).toEqual([0, -1, -1, -1, -1])
    expect(toolbarItems[4].getAttribute('aria-pressed')).toBe('true')
    expect(toolbar.querySelector('[data-roving-item-id]')?.getAttribute('disabled')).toBeNull()

    const group = parsed(
      renderToString(
        <CheckboxGroupRoot
          name="tags"
          defaultValue={['b']}
          orientation="horizontal"
        >
          <CheckboxRoot value="a" aria-label="A" />
          <CheckboxRoot value="b" aria-label="B" />
          <CheckboxRoot value="c" aria-label="C" />
        </CheckboxGroupRoot>,
      ),
    )
    const checkboxes = Array.from(
      group.querySelectorAll<HTMLButtonElement>('[role="checkbox"]'),
    )
    expect(checkboxes.map((item) => item.tabIndex)).toEqual([0, -1, -1])
    expect(checkboxes.map((item) => item.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
    ])
    expect(
      Array.from(group.querySelectorAll<HTMLInputElement>('input')).map(
        (input) => [input.name, input.value],
      ),
    ).toEqual([['tags[0]', 'b']])
  })

  it('does not server-render a Tabs indicator before it can measure', () => {
    const html = renderToString(
      <TabsRoot defaultValue="one">
        <TabsList>
          <TabsIndicator>SSR indicator</TabsIndicator>
          <TabsTrigger value="one">One</TabsTrigger>
        </TabsList>
        <TabsContent value="one">One panel</TabsContent>
      </TabsRoot>,
    )
    expect(html).toContain('role="tablist"')
    expect(html).not.toContain('SSR indicator')
    expect(html).not.toContain('--reka-tabs-indicator-size')
  })

  it('serializes toolbars through their nested toggle group on the server', () => {
    const html = renderToString(
      <form>
        <ToolbarRoot>
          <ToolbarToggleGroup
            type="single"
            defaultValue="center"
            name="align"
          >
            <ToolbarToggleItem value="left">Left</ToolbarToggleItem>
            <ToolbarToggleItem value="center">Center</ToolbarToggleItem>
          </ToolbarToggleGroup>
        </ToolbarRoot>
      </form>,
    )
    expect(html).toContain('name="align"')
    expect(html).toContain('value="center"')
  })

  it('renders closed/open AlertDialog and initial open popover-family content on the server', () => {
    const closed = renderToString(
      <AlertDialogRoot>
        <AlertDialogTrigger>Delete</AlertDialogTrigger>
        <AlertDialogPortal>
          <AlertDialogContent>
            <AlertDialogTitle>Delete?</AlertDialogTitle>
            <AlertDialogDescription>Irreversible.</AlertDialogDescription>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialogRoot>,
    )
    expect(closed).toContain('aria-haspopup="dialog"')
    expect(closed).not.toContain('alertdialog')

    const alert = renderToString(
      <AlertDialogRoot open>
        <AlertDialogTrigger>Delete</AlertDialogTrigger>
        <AlertDialogPortal>
          <AlertDialogContent>
            <AlertDialogTitle>Delete?</AlertDialogTitle>
            <AlertDialogDescription>Irreversible.</AlertDialogDescription>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialogRoot>,
    )
    expect(alert).toContain('role="alertdialog"')
    expect(alert).toContain('aria-modal="true"')
    expect(alert).toContain('Delete?')
    expect(alert).toContain('Irreversible.')
    expect(alert).toMatch(/role="alertdialog"[^>]*aria-labelledby="[^"]+"/)

    const popover = renderToString(
      <PopoverRoot open>
        <PopoverTrigger>Open popover</PopoverTrigger>
        <PopoverPortal>
          <PopoverContent>
            <span>Popover SSR</span>
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>,
    )
    expect(popover).toContain('aria-expanded="true"')
    expect(popover).toContain('role="dialog"')
    expect(popover).toContain('data-state="open"')
    expect(popover).toContain('Popover SSR')

    const hoverCard = renderToString(
      <HoverCardRoot defaultOpen openDelay={0} closeDelay={0}>
        <HoverCardTrigger>Profile</HoverCardTrigger>
        <HoverCardContent>
          <span>HoverCard SSR</span>
        </HoverCardContent>
      </HoverCardRoot>,
    )
    expect(hoverCard).toContain('data-state="open"')
    expect(hoverCard).toContain('HoverCard SSR')

    const tooltip = renderToString(
      <TooltipProvider delayDuration={0}>
        <TooltipRoot defaultOpen>
          <TooltipTrigger>Help</TooltipTrigger>
          <TooltipContent>
            <span>Tooltip SSR</span>
          </TooltipContent>
        </TooltipRoot>
      </TooltipProvider>,
    )
    expect(tooltip).toContain('role="tooltip"')
    expect(tooltip).toContain('data-state="instant-open"')
    expect(tooltip).toContain('Tooltip SSR')
    const describedBy = tooltip.match(/aria-describedby="([^"]+)"/)?.[1]
    expect(describedBy).toBeTruthy()
    expect(tooltip).toContain(`id="${describedBy}"`)
  })
})

describe('Wave 2 SSR', () => {
  it('renders the selection families on the server', () => {
    const listbox = renderToString(
      <ListboxRoot defaultValue="Apple" name="fruit">
        <ListboxContent>
          <ListboxItem value="Apple">Apple</ListboxItem>
          <ListboxItem value="Banana">Banana</ListboxItem>
        </ListboxContent>
      </ListboxRoot>,
    )
    expect(listbox).toContain('role="listbox"')
    expect(listbox).toContain('role="option"')
    expect(listbox).toContain('aria-selected="true"')
    expect(listbox).toContain('name="fruit"')

    const select = renderToString(
      <SelectRoot defaultValue="Apple" name="fruit">
        <SelectTrigger>
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectContent>
          <SelectViewport>
            <SelectItem value="Apple">
              <SelectItemText>Apple</SelectItemText>
            </SelectItem>
            <SelectItem value="Banana">
              <SelectItemText>Banana</SelectItemText>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectRoot>,
    )
    expect(select).toContain('role="combobox"')
    expect(select).toContain('aria-expanded="false"')
    expect(select).toContain('data-reka-select-hidden')
    expect(select).toContain('Apple')
    expect(select).toContain('Banana')

    const combobox = renderToString(
      <ComboboxRoot defaultOpen>
        <ComboboxInput placeholder="Search" />
        <ComboboxContent>
          <ComboboxViewport>
            <ComboboxItem value="Apple" textValue="Apple">
              Apple
            </ComboboxItem>
          </ComboboxViewport>
        </ComboboxContent>
      </ComboboxRoot>,
    )
    expect(combobox).toContain('role="combobox"')
    expect(combobox).toContain('role="listbox"')
    expect(combobox).toContain('data-state="open"')
    expect(combobox).toContain('role="option"')

    const autocomplete = renderToString(
      <AutocompleteRoot defaultValue="ap">
        <AutocompleteInput placeholder="Search" />
      </AutocompleteRoot>,
    )
    expect(autocomplete).toContain('role="combobox"')
    expect(autocomplete).toContain('value="ap"')
    expect(autocomplete).toContain('aria-autocomplete="list"')
  })

  it('renders Field, Form, PinInput, Slider and ScrollArea on the server', () => {
    const field = renderToString(
      <FormRoot>
        <FieldRoot name="email" required>
          <FieldLabel>Email</FieldLabel>
          <FieldControl type="email" />
          <FieldDescription>We never share it.</FieldDescription>
        </FieldRoot>
      </FormRoot>,
    )
    expect(field).toContain('<form')
    expect(field).toContain('novalidate')
    expect(field).toContain('Email')
    expect(field).toContain('We never share it.')
    const labelFor = field.match(/<label[^>]*for="([^"]+)"/)?.[1]
    const inputId = field.match(/<input[^>]*id="([^"]+)"/)?.[1]
    expect(labelFor).toBeTruthy()
    expect(inputId).toBe(labelFor)

    const pin = renderToString(
      <PinInputRoot name="pin" defaultValue={['1', '2']} otp>
        <PinInputInput index={0} />
        <PinInputInput index={1} />
      </PinInputRoot>,
    )
    expect(pin).toContain('name="pin"')
    expect(pin).toContain('value="1"')
    expect(pin).toContain('value="2"')
    expect(pin).toContain('one-time-code')

    const slider = renderToString(
      <SliderRoot defaultValue={[50]}>
        <SliderTrack>
          <SliderRange />
          <SliderThumb />
        </SliderTrack>
      </SliderRoot>,
    )
    expect(slider).toContain('role="slider"')
    expect(slider).toContain('aria-valuenow="50"')

    const scroll = renderToString(
      <ScrollAreaRoot type="always">
        <ScrollAreaViewport>
          <div>Scrollable content</div>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="vertical">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      </ScrollAreaRoot>,
    )
    expect(scroll).toContain('data-reka-scroll-area-viewport')
    expect(scroll).toContain('Scrollable content')
  })

  it('renders Toast and the three menu families on the server', () => {
    const toast = renderToString(
      <ToastProvider label="Notice">
        <ToastRoot duration={0}>
          <ToastTitle>Saved</ToastTitle>
        </ToastRoot>
        <ToastViewport />
      </ToastProvider>,
    )
    expect(toast).toContain('role="region"')

    const dropdown = renderToString(
      <DropdownMenuRoot>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent>
            <DropdownMenuItem>First</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenuRoot>,
    )
    expect(dropdown).toContain('Open')
    expect(dropdown).toContain('aria-haspopup="menu"')

    const contextMenu = renderToString(
      <ContextMenuRoot>
        <ContextMenuTrigger>Right click</ContextMenuTrigger>
      </ContextMenuRoot>,
    )
    expect(contextMenu).toContain('Right click')

    const menubar = renderToString(
      <MenubarRoot>
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
        </MenubarMenu>
      </MenubarRoot>,
    )
    expect(menubar).toContain('role="menubar"')
    expect(menubar).toContain('File')
  })
})
