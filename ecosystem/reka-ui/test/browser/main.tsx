import { createApp, defineComponent, ref } from 'actview'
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
import {
  CheckboxIndicator,
  CheckboxGroupRoot,
  CheckboxRoot,
} from '@actview/reka-ui/checkbox'
import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  TabsIndicator,
} from '@actview/reka-ui/tabs'
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
} from '@actview/reka-ui/avatar'
import { SwitchRoot, SwitchThumb } from '@actview/reka-ui/switch'
import { Toggle } from '@actview/reka-ui/toggle'
import {
  AccordionContent,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from '@actview/reka-ui/accordion'
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from '@actview/reka-ui/collapsible'
import { RadioGroupItem, RadioGroupRoot } from '@actview/reka-ui/radio-group'
import {
  ToolbarButton,
  ToolbarRoot,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from '@actview/reka-ui/toolbar'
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
import {
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from '@actview/reka-ui/popover'
import {
  HoverCardArrow,
  HoverCardContent,
  HoverCardPortal,
  HoverCardRoot,
  HoverCardTrigger,
} from '@actview/reka-ui/hover-card'
import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from '@actview/reka-ui/tooltip'
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from '@actview/reka-ui/select'
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from '@actview/reka-ui/combobox'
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
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
  createToastManager,
  useToastManager,
} from '@actview/reka-ui/toast'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from '@actview/reka-ui/dropdown-menu'
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuTrigger,
} from '@actview/reka-ui/context-menu'
import {
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarTrigger,
} from '@actview/reka-ui/menubar'
import { PinInputInput, PinInputRoot } from '@actview/reka-ui/pin-input'
import {
  FieldControl,
  FieldError,
  FieldLabel,
  FieldRoot,
} from '@actview/reka-ui/field'
import { FormRoot } from '@actview/reka-ui/form'

function DialogView(props: { animated?: boolean }) {
  return (
    <div>
      <button data-testid="outside">Outside button</button>
      <DialogRoot>
        <DialogTrigger data-testid="trigger">Open dialog</DialogTrigger>
        <DialogPortal>
          <DialogOverlay class="dialog-overlay" data-testid="overlay" />
          <DialogContent
            data-testid="content"
            class={
              props.animated
                ? 'dialog-content animated-content'
                : 'dialog-content'
            }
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

function DialogFixture() {
  return <DialogView />
}

function AnimatedDialogFixture() {
  return <DialogView animated />
}

function TabsFixture() {
  return (
    <TabsRoot defaultValue="overview">
      <TabsList aria-label="Sections">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content</TabsContent>
      <TabsContent value="analytics">Analytics content</TabsContent>
      <TabsContent value="settings">Settings content</TabsContent>
    </TabsRoot>
  )
}

function CheckboxFixture() {
  return (
    <CheckboxRoot aria-label="Accept terms">
      <CheckboxIndicator data-testid="indicator">✓</CheckboxIndicator>
    </CheckboxRoot>
  )
}

function ToggleSwitchFixture() {
  return (
    <div class="rv-demo rv-demo-stack">
      <Toggle aria-label="Bold">{({ state }) => <span>{state}</span>}</Toggle>
      <SwitchRoot aria-label="Airplane mode">
        {({ checked }) => (
          <SwitchThumb data-testid="switch-thumb">
            {checked ? 'ON' : 'OFF'}
          </SwitchThumb>
        )}
      </SwitchRoot>
    </div>
  )
}

const avatarUrl =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' rx='20' fill='%232563eb'/%3E%3C/svg%3E"

function AvatarFixture() {
  return (
    <div class="rv-demo rv-demo-stack">
      <AvatarRoot data-testid="avatar-ok">
        <AvatarImage
          data-testid="avatar-image"
          src={avatarUrl}
          alt="Loaded avatar"
        />
        <AvatarFallback data-testid="avatar-fallback">AL</AvatarFallback>
      </AvatarRoot>
      <AvatarRoot data-testid="avatar-broken">
        <AvatarImage
          data-testid="broken-image"
          src="data:image/png;base64,not-an-image"
          alt="Broken avatar"
        />
        <AvatarFallback data-testid="broken-fallback">FB</AvatarFallback>
      </AvatarRoot>
    </div>
  )
}

function CollapsibleAccordionFixture() {
  return (
    <div>
      <CollapsibleRoot data-testid="collapsible">
        <CollapsibleTrigger data-testid="collapsible-trigger">
          Details
        </CollapsibleTrigger>
        <CollapsibleContent data-testid="collapsible-content">
          Collapsible body
        </CollapsibleContent>
      </CollapsibleRoot>
      <AccordionRoot
        type="single"
        collapsible
        defaultValue="size"
        data-testid="accordion"
      >
        <AccordionItem value="size">
          <AccordionTrigger data-testid="accordion-size">Size</AccordionTrigger>
          <AccordionContent data-testid="accordion-size-content">
            Size panel
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="color" disabled>
          <AccordionTrigger data-testid="accordion-color">
            Color
          </AccordionTrigger>
          <AccordionContent>Color panel</AccordionContent>
        </AccordionItem>
        <AccordionItem value="ship">
          <AccordionTrigger data-testid="accordion-ship">
            Shipping
          </AccordionTrigger>
          <AccordionContent data-testid="accordion-ship-content">
            Shipping panel
          </AccordionContent>
        </AccordionItem>
      </AccordionRoot>
    </div>
  )
}

function RadioToggleToolbarFixture() {
  return (
    <div>
      <ToolbarRoot aria-label="Formatting">
        <ToolbarButton data-testid="toolbar-button">Plain</ToolbarButton>
        <ToolbarToggleGroup type="single" defaultValue="center">
          <ToolbarToggleItem value="left" data-testid="toolbar-left">
            Left
          </ToolbarToggleItem>
          <ToolbarToggleItem value="center" data-testid="toolbar-center">
            Center
          </ToolbarToggleItem>
          <ToolbarToggleItem value="right" data-testid="toolbar-right">
            Right
          </ToolbarToggleItem>
        </ToolbarToggleGroup>
        <ToolbarButton data-testid="toolbar-last">Last</ToolbarButton>
      </ToolbarRoot>
      <RadioGroupRoot
        defaultValue="a"
        name="letter"
        orientation="vertical"
        data-testid="radio-group"
      >
        <RadioGroupItem value="a" data-testid="radio-a">
          A
        </RadioGroupItem>
        <RadioGroupItem value="b" data-testid="radio-b">
          B
        </RadioGroupItem>
        <RadioGroupItem value="c" data-testid="radio-c" disabled>
          C
        </RadioGroupItem>
      </RadioGroupRoot>
    </div>
  )
}

function CheckboxGroupFixture() {
  return (
    <CheckboxGroupRoot
      allValues={['a', 'b', 'c']}
      defaultValue={['c']}
      orientation="vertical"
    >
      <CheckboxRoot
        id="group-parent"
        parent
        data-testid="group-parent"
        aria-label="All"
      >
        All
      </CheckboxRoot>
      <CheckboxRoot id="group-a" value="a" data-testid="group-a" aria-label="A">
        A
      </CheckboxRoot>
      <CheckboxRoot id="group-b" value="b" data-testid="group-b" aria-label="B">
        B
      </CheckboxRoot>
      <CheckboxRoot
        id="group-c"
        value="c"
        data-testid="group-c"
        aria-label="C"
        disabled
      >
        C
      </CheckboxRoot>
    </CheckboxGroupRoot>
  )
}

function TabsIndicatorFixture() {
  return (
    <TabsRoot defaultValue="overview">
      <TabsList aria-label="Sections" class="indicator-tabs-list">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analytics">Analytics and reports</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
        <TabsIndicator data-testid="tabs-indicator" class="tabs-indicator" />
      </TabsList>
      <TabsContent value="overview">Overview content</TabsContent>
      <TabsContent value="analytics">Analytics content</TabsContent>
      <TabsContent value="settings">Settings content</TabsContent>
    </TabsRoot>
  )
}

function AlertDialogFixture() {
  return (
    <div>
      <button data-testid="alert-outside">Outside</button>
      <AlertDialogRoot>
        <AlertDialogTrigger data-testid="alert-trigger">
          Delete project
        </AlertDialogTrigger>
        <AlertDialogPortal>
          <AlertDialogOverlay
            class="overlay-backdrop"
            data-testid="alert-overlay"
          />
          <AlertDialogContent
            data-testid="alert-content"
            class="overlay-card alert-card"
          >
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
            <AlertDialogAction data-testid="alert-action">
              Delete
            </AlertDialogAction>
            <AlertDialogCancel data-testid="alert-cancel">
              Cancel
            </AlertDialogCancel>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialogRoot>
    </div>
  )
}

function PopoverFixture() {
  return (
    <PopoverRoot>
      <PopoverTrigger data-testid="popover-trigger" class="overlay-trigger">
        Open popover
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          data-testid="popover-content"
          class="overlay-card"
          side="bottom"
          sideOffset={8}
          align="center"
        >
          <PopoverArrow data-testid="popover-arrow" class="overlay-arrow" />
          <button data-testid="popover-first">First action</button>
          <PopoverClose data-testid="popover-close">Close</PopoverClose>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  )
}

function HoverCardFixture() {
  return (
    <HoverCardRoot openDelay={80} closeDelay={80}>
      <HoverCardTrigger asChild>
        <button data-testid="hover-trigger" class="overlay-trigger">
          Profile
        </button>
      </HoverCardTrigger>
      <HoverCardPortal>
        <HoverCardContent
          data-testid="hover-content"
          class="overlay-card"
          side="bottom"
          sideOffset={8}
        >
          <HoverCardArrow data-testid="hover-arrow" class="overlay-arrow" />
          <a data-testid="hover-link" href="#details">
            Details
          </a>
          <p>Ada Lovelace</p>
        </HoverCardContent>
      </HoverCardPortal>
    </HoverCardRoot>
  )
}

function TooltipFixture() {
  return (
    <TooltipProvider delayDuration={80} skipDelayDuration={100}>
      <TooltipRoot>
        <TooltipTrigger data-testid="tooltip-trigger" class="overlay-trigger">
          Help
        </TooltipTrigger>
        <TooltipPortal>
          <TooltipContent
            data-testid="tooltip-content"
            class="overlay-card"
            side="right"
            sideOffset={8}
            align="center"
          >
            <TooltipArrow data-testid="tooltip-arrow" class="overlay-arrow" />
            Tooltip body
          </TooltipContent>
        </TooltipPortal>
      </TooltipRoot>
    </TooltipProvider>
  )
}

function SelectFixture() {
  const fruits = ['Apple', 'Banana', 'Cherry']
  return (
    <div style={{ padding: '80px' }}>
      <button data-testid="select-outside">Outside</button>
      <SelectRoot defaultValue="Apple" name="fruit">
        <SelectTrigger
          data-testid="select-trigger"
          style={{ width: '200px', height: '36px' }}
        >
          <SelectValue data-testid="select-value" placeholder="Pick a fruit" />
        </SelectTrigger>
        <SelectPortal>
          <SelectContent
            data-testid="select-content"
            position="popper"
            side="bottom"
            align="start"
            sideOffset={6}
            style={{ width: 'var(--reka-select-trigger-width)' }}
          >
            <SelectViewport>
              {fruits.map((fruit) => (
                <SelectItem
                  key={fruit}
                  value={fruit}
                  data-testid={`select-${fruit.toLowerCase()}`}
                >
                  <SelectItemText>{fruit}</SelectItemText>
                  <SelectItemIndicator
                    data-testid={`select-${fruit.toLowerCase()}-indicator`}
                  >
                    ✓
                  </SelectItemIndicator>
                </SelectItem>
              ))}
            </SelectViewport>
          </SelectContent>
        </SelectPortal>
      </SelectRoot>
    </div>
  )
}

function ComboboxFixture() {
  const fruits = ['Apple', 'Banana', 'Cherry']
  return (
    <div style={{ padding: '80px' }}>
      <button data-testid="combo-outside">Outside</button>
      <ComboboxRoot defaultValue="Apple">
        <ComboboxAnchor
          data-testid="combo-anchor"
          style={{ display: 'flex', width: '240px' }}
        >
          <ComboboxInput
            data-testid="combo-input"
            style={{ width: '200px', height: '36px' }}
          />
          <ComboboxTrigger data-testid="combo-trigger">▼</ComboboxTrigger>
        </ComboboxAnchor>
        <ComboboxPortal>
          <ComboboxContent
            data-testid="combo-content"
            position="popper"
            side="bottom"
            align="start"
            sideOffset={6}
            style={{ width: 'var(--reka-combobox-trigger-width)' }}
          >
            <ComboboxViewport>
              {fruits.map((fruit) => (
                <ComboboxItem
                  key={fruit}
                  value={fruit}
                  textValue={fruit}
                  data-testid={`combo-${fruit.toLowerCase()}`}
                >
                  <ComboboxItemIndicator
                    data-testid={`combo-${fruit.toLowerCase()}-indicator`}
                  >
                    ✓
                  </ComboboxItemIndicator>
                  {fruit}
                </ComboboxItem>
              ))}
            </ComboboxViewport>
          </ComboboxContent>
        </ComboboxPortal>
      </ComboboxRoot>
    </div>
  )
}

function SliderFixture() {
  return (
    <div style={{ padding: '80px', width: '340px' }}>
      <SliderRoot
        defaultValue={[30]}
        min={0}
        max={100}
        step={10}
        name="volume"
        data-testid="slider-root"
        style={{ display: 'block', width: '300px' }}
      >
        <SliderTrack
          data-testid="slider-track"
          style={{
            display: 'block',
            position: 'relative',
            height: '8px',
            width: '300px',
            background: '#ddd',
          }}
        >
          <SliderRange
            data-testid="slider-range"
            style={{
              position: 'absolute',
              height: '100%',
              background: '#333',
            }}
          />
          <SliderThumb
            data-testid="slider-thumb"
            style={{
              width: '16px',
              height: '16px',
              top: '-4px',
              background: '#111',
              borderRadius: '50%',
            }}
          />
        </SliderTrack>
      </SliderRoot>
    </div>
  )
}

function ScrollAreaFixture() {
  return (
    <div style={{ padding: '80px' }}>
      <ScrollAreaRoot
        type="always"
        data-testid="scroll-root"
        style={{
          width: '240px',
          height: '160px',
          position: 'relative',
          overflow: 'hidden',
          border: '1px solid #999',
        }}
      >
        <ScrollAreaViewport
          data-testid="scroll-viewport"
          style={{ width: '100%', height: '100%' }}
        >
          <div style={{ width: '600px', height: '600px' }}>
            Large scroll content
          </div>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar
          orientation="vertical"
          data-testid="scroll-vertical"
          style={{
            width: '10px',
            position: 'absolute',
            top: '0',
            right: '0',
            bottom: '0',
          }}
        >
          <ScrollAreaThumb
            data-testid="scroll-thumb"
            style={{ background: '#333' }}
          />
        </ScrollAreaScrollbar>
      </ScrollAreaRoot>
    </div>
  )
}

const toastBrowserManager = createToastManager()

const ToastBrowserList = defineComponent(function ToastBrowserList() {
  const api = useToastManager()
  return () => (
    <ToastViewport data-testid="toast-viewport">
      {api.toasts.value.map((toast) => (
        <ToastRoot key={toast.id} toast={toast} data-testid="toast-item">
          <ToastTitle data-testid="toast-title" />
          <ToastDescription data-testid="toast-description" />
          <ToastClose data-testid="toast-close">Dismiss</ToastClose>
        </ToastRoot>
      ))}
    </ToastViewport>
  )
}, 'ToastBrowserList')

function ToastFixture() {
  return (
    <div style={{ padding: '80px' }}>
      <button
        data-testid="toast-add"
        onClick={() =>
          toastBrowserManager.add({
            title: 'Saved',
            description: 'Changes stored',
            duration: 0,
          })
        }
      >
        Add toast
      </button>
      <button
        data-testid="toast-add-timed"
        onClick={() =>
          toastBrowserManager.add({ title: 'Timed toast', duration: 450 })
        }
      >
        Add timed toast
      </button>
      <ToastProvider toastManager={toastBrowserManager} duration={0}>
        <ToastBrowserList />
      </ToastProvider>
    </div>
  )
}

function DropdownMenuFixture() {
  return (
    <div style={{ padding: '80px' }}>
      <button data-testid="menu-outside">Outside</button>
      <DropdownMenuRoot>
        <DropdownMenuTrigger
          data-testid="menu-trigger"
          style={{ width: '160px', height: '36px' }}
        >
          Open menu
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent
            data-testid="menu-content"
            side="bottom"
            sideOffset={6}
            align="start"
            style={{ minWidth: '160px' }}
          >
            <DropdownMenuItem data-testid="menu-first">
              First action
            </DropdownMenuItem>
            <DropdownMenuItem data-testid="menu-second">
              Second action
            </DropdownMenuItem>
            <DropdownMenuItem data-testid="menu-disabled" disabled>
              Disabled action
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenuRoot>
    </div>
  )
}

function ContextMenuFixture() {
  return (
    <div style={{ padding: '80px' }}>
      <ContextMenuRoot>
        <ContextMenuTrigger
          data-testid="context-area"
          style={{
            width: '200px',
            height: '120px',
            border: '1px solid #999',
          }}
        >
          Right click area
        </ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuContent data-testid="context-content">
            <ContextMenuItem data-testid="context-first">Copy</ContextMenuItem>
            <ContextMenuItem data-testid="context-second">
              Paste
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenuPortal>
      </ContextMenuRoot>
    </div>
  )
}

function MenubarFixture() {
  return (
    <div style={{ padding: '80px' }}>
      <MenubarRoot
        data-testid="menubar"
        style={{ display: 'flex', gap: '4px' }}
      >
        <MenubarMenu value="file">
          <MenubarTrigger data-testid="menubar-file">File</MenubarTrigger>
          <MenubarPortal>
            <MenubarContent data-testid="menubar-file-content">
              <MenubarItem data-testid="menubar-new">New</MenubarItem>
              <MenubarItem data-testid="menubar-open">Open</MenubarItem>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
        <MenubarMenu value="edit">
          <MenubarTrigger data-testid="menubar-edit">Edit</MenubarTrigger>
          <MenubarPortal>
            <MenubarContent data-testid="menubar-edit-content">
              <MenubarItem data-testid="menubar-undo">Undo</MenubarItem>
            </MenubarContent>
          </MenubarPortal>
        </MenubarMenu>
      </MenubarRoot>
    </div>
  )
}

function PinInputFixture() {
  return (
    <div style={{ padding: '80px' }}>
      <PinInputRoot name="pin" otp>
        {[0, 1, 2, 3].map((index) => (
          <PinInputInput
            key={index}
            index={index}
            data-testid={`pin-${index}`}
            style={{ width: '36px', height: '44px' }}
          />
        ))}
      </PinInputRoot>
    </div>
  )
}

const FormFieldFixture = defineComponent(function FormFieldFixture() {
  const result = ref('')
  return () => (
    <div style={{ padding: '80px' }}>
      <FormRoot
        onFormSubmit={(values) => {
          result.value = JSON.stringify(values)
        }}
      >
        <FieldRoot name="email" required>
          <FieldLabel data-testid="field-label">Email</FieldLabel>
          <FieldControl data-testid="field-control" type="email" />
          <FieldError data-testid="field-error" match="valueMissing">
            Email is required
          </FieldError>
        </FieldRoot>
        <button type="submit" data-testid="form-submit">
          Submit
        </button>
      </FormRoot>
      <output data-testid="form-result">{result.value}</output>
    </div>
  )
}, 'FormFieldFixture')

const fixtures = {
  dialog: DialogFixture,
  'dialog-animated': AnimatedDialogFixture,
  tabs: TabsFixture,
  checkbox: CheckboxFixture,
  'toggle-switch': ToggleSwitchFixture,
  avatar: AvatarFixture,
  'collapsible-accordion': CollapsibleAccordionFixture,
  'radio-toggle-toolbar': RadioToggleToolbarFixture,
  'checkbox-group': CheckboxGroupFixture,
  'tabs-indicator': TabsIndicatorFixture,
  'alert-dialog': AlertDialogFixture,
  popover: PopoverFixture,
  'hover-card': HoverCardFixture,
  tooltip: TooltipFixture,
  select: SelectFixture,
  combobox: ComboboxFixture,
  slider: SliderFixture,
  'scroll-area': ScrollAreaFixture,
  toast: ToastFixture,
  'dropdown-menu': DropdownMenuFixture,
  'context-menu': ContextMenuFixture,
  menubar: MenubarFixture,
  'pin-input': PinInputFixture,
  'form-field': FormFieldFixture,
}

const requested =
  new URLSearchParams(location.search).get('fixture') ?? 'dialog'
const component = fixtures[requested as keyof typeof fixtures] ?? DialogFixture
createApp(component).mount('#app')
