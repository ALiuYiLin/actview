/**
 * Small typeahead helper shared by the list- and menu-like widgets.
 *
 * Matches Reka's behavior: repeated characters cycle through items starting
 * with that character, and a single-character search skips the current item.
 */
export function getNextTypeaheadMatch<T>(
  values: T[],
  search: string,
  currentMatch: T | undefined,
  getText: (value: T) => string,
): T | undefined {
  const isRepeated =
    search.length > 1 && Array.from(search).every((char) => char === search[0])
  const normalizedSearch = isRepeated ? search[0] : search
  const currentMatchIndex = currentMatch ? values.indexOf(currentMatch) : -1
  let wrappedValues = values.map(
    (_, index) =>
      values[(Math.max(currentMatchIndex, 0) + index) % values.length],
  )
  if (normalizedSearch.length === 1) {
    wrappedValues = wrappedValues.filter((value) => value !== currentMatch)
  }
  const nextMatch = wrappedValues.find((value) =>
    getText(value).toLowerCase().startsWith(normalizedSearch.toLowerCase()),
  )
  return nextMatch !== currentMatch ? nextMatch : undefined
}

export interface TypeaheadController {
  /** Append `key` to the current search and return the combined search text. */
  push: (key: string) => string
  /** The current search text without changing it. */
  get: () => string
  reset: () => void
}

/**
 * Typeahead buffer that resets one second after the last key was typed. The
 * buffer is plain state because it is only read from DOM event handlers.
 */
export function createTypeahead(timeout = 1000): TypeaheadController {
  let search = ''
  let timer: ReturnType<typeof setTimeout> | undefined
  return {
    push(key: string): string {
      search += key
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        search = ''
        timer = undefined
      }, timeout)
      return search
    },
    get(): string {
      return search
    },
    reset(): void {
      if (timer) clearTimeout(timer)
      timer = undefined
      search = ''
    },
  }
}

/**
 * Whether the event is a select-all shortcut (`Ctrl`, `Meta` or `Alt` with
 * `A`). Non-Latin layouts report their own character for the key, so the
 * physical `KeyA` code is used for those.
 */
export function isSelectAllShortcut(event: KeyboardEvent): boolean {
  const isMetaKey = event.altKey || event.ctrlKey || event.metaKey
  if (!isMetaKey) return false
  if (event.key === 'a') return true
  const isNonLatin =
    event.key.length === 1 && event.key.charCodeAt(0) > 127
  return isNonLatin && !event.altKey && event.code === 'KeyA'
}
