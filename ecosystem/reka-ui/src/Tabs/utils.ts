import type { TabsValue } from './context'

export function sameTabValue(a: unknown, b: unknown): boolean {
  return (
    a === b ||
    (typeof a === 'number' &&
      typeof b === 'number' &&
      Number.isNaN(a) &&
      Number.isNaN(b))
  )
}

export function makeTriggerId(baseId: string, value: TabsValue): string {
  return `${baseId}-trigger-${String(value)}`
}

export function makeContentId(baseId: string, value: TabsValue): string {
  return `${baseId}-content-${String(value)}`
}
