export const DEFAULT_STYLE = 'luma'

export interface ComponentSpec {
  file: string
  sourceDir: string
  css: string
  dependencies: readonly string[]
}

const HTML_DEPENDENCIES = ['actview', '@actview/jsx'] as const
const REKA_DEPENDENCIES = ['actview', '@actview/jsx', '@actview/reka-ui'] as const

const COMPONENT_REGISTRY = {
  accordion: {
    file: 'Accordion.tsx',
    sourceDir: 'accordion',
    css: 'accordion.css',
    dependencies: REKA_DEPENDENCIES,
  },
  alert: {
    file: 'Alert.tsx',
    sourceDir: 'alert',
    css: 'alert.css',
    dependencies: HTML_DEPENDENCIES,
  },
  'alert-dialog': {
    file: 'AlertDialog.tsx',
    sourceDir: 'alert-dialog',
    css: 'alert-dialog.css',
    dependencies: REKA_DEPENDENCIES,
  },
  'aspect-ratio': {
    file: 'AspectRatio.tsx',
    sourceDir: 'aspect-ratio',
    css: 'aspect-ratio.css',
    dependencies: HTML_DEPENDENCIES,
  },
  avatar: {
    file: 'Avatar.tsx',
    sourceDir: 'avatar',
    css: 'avatar.css',
    dependencies: REKA_DEPENDENCIES,
  },
  badge: {
    file: 'Badge.tsx',
    sourceDir: 'badge',
    css: 'badge.css',
    dependencies: HTML_DEPENDENCIES,
  },
  breadcrumb: {
    file: 'Breadcrumb.tsx',
    sourceDir: 'breadcrumb',
    css: 'breadcrumb.css',
    dependencies: HTML_DEPENDENCIES,
  },
  button: {
    file: 'Button.tsx',
    sourceDir: 'button',
    css: 'button.css',
    dependencies: HTML_DEPENDENCIES,
  },
  card: {
    file: 'Card.tsx',
    sourceDir: 'card',
    css: 'card.css',
    dependencies: HTML_DEPENDENCIES,
  },
  checkbox: {
    file: 'Checkbox.tsx',
    sourceDir: 'checkbox',
    css: 'checkbox.css',
    dependencies: REKA_DEPENDENCIES,
  },
  collapsible: {
    file: 'Collapsible.tsx',
    sourceDir: 'collapsible',
    css: 'collapsible.css',
    dependencies: REKA_DEPENDENCIES,
  },
  combobox: {
    file: 'Combobox.tsx',
    sourceDir: 'combobox',
    css: 'combobox.css',
    dependencies: REKA_DEPENDENCIES,
  },
  command: {
    file: 'Command.tsx',
    sourceDir: 'command',
    css: 'command.css',
    dependencies: REKA_DEPENDENCIES,
  },
  'context-menu': {
    file: 'ContextMenu.tsx',
    sourceDir: 'context-menu',
    css: 'context-menu.css',
    dependencies: REKA_DEPENDENCIES,
  },
  dialog: {
    file: 'Dialog.tsx',
    sourceDir: 'dialog',
    css: 'dialog.css',
    dependencies: REKA_DEPENDENCIES,
  },
  'dropdown-menu': {
    file: 'DropdownMenu.tsx',
    sourceDir: 'dropdown-menu',
    css: 'dropdown-menu.css',
    dependencies: REKA_DEPENDENCIES,
  },
  'hover-card': {
    file: 'HoverCard.tsx',
    sourceDir: 'hover-card',
    css: 'hover-card.css',
    dependencies: REKA_DEPENDENCIES,
  },
  input: {
    file: 'Input.tsx',
    sourceDir: 'input',
    css: 'input.css',
    dependencies: HTML_DEPENDENCIES,
  },
  label: {
    file: 'Label.tsx',
    sourceDir: 'label',
    css: 'label.css',
    dependencies: REKA_DEPENDENCIES,
  },
  menubar: {
    file: 'Menubar.tsx',
    sourceDir: 'menubar',
    css: 'menubar.css',
    dependencies: REKA_DEPENDENCIES,
  },
  'pin-input': {
    file: 'PinInput.tsx',
    sourceDir: 'pin-input',
    css: 'pin-input.css',
    dependencies: REKA_DEPENDENCIES,
  },
  popover: {
    file: 'Popover.tsx',
    sourceDir: 'popover',
    css: 'popover.css',
    dependencies: REKA_DEPENDENCIES,
  },
  progress: {
    file: 'Progress.tsx',
    sourceDir: 'progress',
    css: 'progress.css',
    dependencies: REKA_DEPENDENCIES,
  },
  'radio-group': {
    file: 'RadioGroup.tsx',
    sourceDir: 'radio-group',
    css: 'radio-group.css',
    dependencies: REKA_DEPENDENCIES,
  },
  'scroll-area': {
    file: 'ScrollArea.tsx',
    sourceDir: 'scroll-area',
    css: 'scroll-area.css',
    dependencies: REKA_DEPENDENCIES,
  },
  select: {
    file: 'Select.tsx',
    sourceDir: 'select',
    css: 'select.css',
    dependencies: REKA_DEPENDENCIES,
  },
  separator: {
    file: 'Separator.tsx',
    sourceDir: 'separator',
    css: 'separator.css',
    dependencies: REKA_DEPENDENCIES,
  },
  sheet: {
    file: 'Sheet.tsx',
    sourceDir: 'sheet',
    css: 'sheet.css',
    dependencies: REKA_DEPENDENCIES,
  },
  skeleton: {
    file: 'Skeleton.tsx',
    sourceDir: 'skeleton',
    css: 'skeleton.css',
    dependencies: HTML_DEPENDENCIES,
  },
  slider: {
    file: 'Slider.tsx',
    sourceDir: 'slider',
    css: 'slider.css',
    dependencies: REKA_DEPENDENCIES,
  },
  switch: {
    file: 'Switch.tsx',
    sourceDir: 'switch',
    css: 'switch.css',
    dependencies: REKA_DEPENDENCIES,
  },
  table: {
    file: 'Table.tsx',
    sourceDir: 'table',
    css: 'table.css',
    dependencies: HTML_DEPENDENCIES,
  },
  tabs: {
    file: 'Tabs.tsx',
    sourceDir: 'tabs',
    css: 'tabs.css',
    dependencies: REKA_DEPENDENCIES,
  },
  textarea: {
    file: 'Textarea.tsx',
    sourceDir: 'textarea',
    css: 'textarea.css',
    dependencies: HTML_DEPENDENCIES,
  },
  toggle: {
    file: 'Toggle.tsx',
    sourceDir: 'toggle',
    css: 'toggle.css',
    dependencies: REKA_DEPENDENCIES,
  },
  'toggle-group': {
    file: 'ToggleGroup.tsx',
    sourceDir: 'toggle-group',
    css: 'toggle-group.css',
    dependencies: REKA_DEPENDENCIES,
  },
  tooltip: {
    file: 'Tooltip.tsx',
    sourceDir: 'tooltip',
    css: 'tooltip.css',
    dependencies: REKA_DEPENDENCIES,
  },
} as const satisfies Record<string, ComponentSpec>

export type ComponentName = keyof typeof COMPONENT_REGISTRY

export function isComponentName(value: string): value is ComponentName {
  return Object.hasOwn(COMPONENT_REGISTRY, value)
}

export function getComponentSpec(name: ComponentName): ComponentSpec {
  return COMPONENT_REGISTRY[name]
}

export function listComponentNames(): readonly ComponentName[] {
  return Object.keys(COMPONENT_REGISTRY) as ComponentName[]
}
