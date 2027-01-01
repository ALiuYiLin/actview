// ============================================================
// Lucide 运行时通用工具
//   从 Lucide 共享工具复制的最小实现（ISC），避免依赖 Lucide
//   monorepo 的私有 workspace 包。
// ============================================================

export const toCamelCase = (string: string): string =>
  string.replace(/^([A-Z])|[\s-_]+(\w)/g, (_match, upper, separator) =>
    separator
      ? separator.toUpperCase()
      : String(upper).toLowerCase(),
  )

export const toKebabCase = (string: string): string =>
  string
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()

export const toPascalCase = (string: string): string => {
  const camelCase = toCamelCase(string)
  return camelCase.charAt(0).toUpperCase() + camelCase.slice(1)
}

export const mergeClasses = (
  ...classes: Array<string | undefined | null>
): string =>
  classes
    .filter((className, index, array) => {
      return (
        Boolean(className) &&
        (className as string).trim() !== '' &&
        array.indexOf(className) === index
      )
    })
    .join(' ')
    .trim()

export const hasA11yProp = (
  props: Record<string, any>,
): boolean => {
  for (const prop in props) {
    if (
      prop.startsWith('aria-') ||
      prop === 'role' ||
      prop === 'title'
    ) {
      return true
    }
  }

  return false
}
