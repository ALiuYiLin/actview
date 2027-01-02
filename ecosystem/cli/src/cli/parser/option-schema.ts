export type BooleanInitOption = 'router' | 'store' | 'install' | 'yes' | 'force'

export type InitOptionDefinition =
  | { key: BooleanInitOption; kind: 'boolean'; value: boolean }
  | { key: 'pm'; kind: 'string' }

export const INIT_OPTION_SCHEMA: Readonly<
  Record<string, InitOptionDefinition>
> = {
  '--router': { key: 'router', kind: 'boolean', value: true },
  '--no-router': { key: 'router', kind: 'boolean', value: false },
  '--store': { key: 'store', kind: 'boolean', value: true },
  '--no-store': { key: 'store', kind: 'boolean', value: false },
  '--pm': { key: 'pm', kind: 'string' },
  '--install': { key: 'install', kind: 'boolean', value: true },
  '--no-install': { key: 'install', kind: 'boolean', value: false },
  '-y': { key: 'yes', kind: 'boolean', value: true },
  '--yes': { key: 'yes', kind: 'boolean', value: true },
  '-f': { key: 'force', kind: 'boolean', value: true },
  '--force': { key: 'force', kind: 'boolean', value: true },
}
