import { computed, ref, watch } from 'actview'

export interface ControllableStateOptions<T> {
  /** Read the controlled prop. `undefined` means the state is uncontrolled. */
  value: () => T | undefined
  defaultValue: T
  onChange?: (value: T) => void
}

/**
 * ActView-native replacement for VueUse's `useVModel`.
 *
 * - A value supplied by the parent always wins.
 * - Without one, the component owns an internal value and still reports changes.
 * - The last accepted controlled value is remembered so that switching back to
 *   uncontrolled does not jump to a stale initial value.
 * - A refused controlled update is not mirrored locally, so a later request can
 *   be issued and reported again.
 */
export function useControllableState<T>(options: ControllableStateOptions<T>) {
  const initial = options.value()
  const internal = ref<T>(
    initial !== undefined ? initial : options.defaultValue,
  ) as { value: T }

  watch(
    () => options.value(),
    (next) => {
      if (next !== undefined) internal.value = next
    },
    { flush: 'sync' },
  )

  return computed<T>({
    get() {
      const controlled = options.value()
      return controlled !== undefined ? controlled : internal.value
    },
    set(next: T) {
      const controlled = options.value()
      const current = controlled !== undefined ? controlled : internal.value
      if (Object.is(current, next)) return
      if (controlled === undefined) internal.value = next
      options.onChange?.(next)
    },
  })
}
