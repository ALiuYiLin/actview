import { createApp } from 'actview'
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
  CheckboxRoot,
} from '@actview/reka-ui/checkbox'
import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'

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

const fixtures = {
  dialog: DialogFixture,
  'dialog-animated': AnimatedDialogFixture,
  tabs: TabsFixture,
  checkbox: CheckboxFixture,
}

const requested = new URLSearchParams(location.search).get('fixture') ?? 'dialog'
const component = fixtures[requested as keyof typeof fixtures] ?? DialogFixture
createApp(component).mount('#app')
