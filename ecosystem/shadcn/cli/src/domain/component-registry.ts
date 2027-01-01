export const DEFAULT_STYLE = 'luma'

export interface ComponentSpec {
  file: string
  sourceDir: string
  css: string
  dependencies: readonly string[]
}

const COMPONENT_REGISTRY = {
  button: {
    file: 'Button.tsx',
    sourceDir: 'button',
    css: 'button.css',
    dependencies: ['actview', '@actview/jsx'],
  },
  dialog: {
    file: 'Dialog.tsx',
    sourceDir: 'dialog',
    css: 'dialog.css',
    dependencies: ['actview', '@actview/jsx', '@actview/reka-ui'],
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
