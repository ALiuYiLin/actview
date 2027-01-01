export interface FormInputDescriptor {
  name: string
  value: unknown
}

/**
 * Name/value pairs emitted by Reka's form-input counterpart. Scalars keep the
 * field name, arrays use `name[index]`, and object entries use `name[key]`.
 */
export function getFormInputDescriptors(
  name: string,
  value: unknown,
): FormInputDescriptor[] {
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    value == null
  ) {
    return [{ name, value }]
  }
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => {
      if (entry !== null && typeof entry === 'object') {
        return Object.entries(entry).map(([key, nested]) => ({
          name: `${name}[${index}][${key}]`,
          value: nested,
        }))
      }
      return [{ name: `${name}[${index}]`, value: entry }]
    })
  }
  if (typeof value === 'object') {
    return Object.entries(value).map(([key, nested]) => ({
      name: `${name}[${key}]`,
      value: nested,
    }))
  }
  return []
}
