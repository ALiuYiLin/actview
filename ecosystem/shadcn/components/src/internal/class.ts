import type { ClassValue } from '@actview/jsx'

/** Merge semantic class names without a Tailwind-aware merge dependency. */
export function mergeClass(...values: ClassValue[]): string {
  const classes: string[] = []

  const append = (value: ClassValue): void => {
    if (value === null || value === undefined || value === false || value === true) {
      return
    }
    if (Array.isArray(value)) {
      value.forEach(append)
      return
    }
    if (typeof value === 'object') {
      for (const [name, enabled] of Object.entries(value)) {
        if (enabled) classes.push(name)
      }
      return
    }
    const name = String(value).trim()
    if (name) classes.push(name)
  }

  values.forEach(append)
  return classes.join(' ')
}
