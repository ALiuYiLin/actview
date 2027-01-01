import { nextTick, onBeforeUnmount, ref, watch } from 'actview'
import type { Ref } from 'actview'
import { waitForAnimations } from './dom'

export interface PresenceState {
  /** Whether the subtree should currently be rendered (including leave). */
  mounted: Ref<boolean>
  /** True from the close request until leave animations finish. */
  leaving: Ref<boolean>
}

/**
 * Mount/leave state for a component that stays mounted while its `data-state`
 * flips to closed. CSS transitions and animations are observed through the Web
 * Animations API; without animations the subtree unmounts after the render
 * commit, never before it.
 */
export function usePresence(
  present: () => boolean,
  element: Ref<Element | null | undefined>,
  onExitComplete?: () => void,
): PresenceState {
  const mounted = ref(present())
  const leaving = ref(false)
  let generation = 0

  watch(present, (isPresent) => {
    const current = ++generation
    if (isPresent) {
      mounted.value = true
      leaving.value = false
      return
    }
    if (!mounted.value) return
    leaving.value = true
    nextTick(async () => {
      await waitForAnimations(element.value)
      if (current !== generation) return
      mounted.value = false
      leaving.value = false
      onExitComplete?.()
    })
  })

  onBeforeUnmount(() => {
    generation++
  })

  return { mounted, leaving }
}
