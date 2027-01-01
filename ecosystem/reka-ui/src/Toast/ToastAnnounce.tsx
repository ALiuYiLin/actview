import { defineComponent, onBeforeUnmount, onMounted, ref } from 'actview'
import { VisuallyHidden } from '../VisuallyHidden'
import { injectToastProviderContext } from './context'

export interface ToastAnnounceProps {
  role?: string
  ariaLive?: 'assertive' | 'polite' | 'off'
  children?: any
}

/**
 * Hidden live region for the toast. The text is rendered after the next two
 * animation frames (to make NVDA announce it) or after one second, whichever
 * comes first, mirroring the upstream implementation.
 */
export const ToastAnnounce = defineComponent(function ToastAnnounce(
  props: ToastAnnounceProps,
) {
  const providerContext = injectToastProviderContext('ToastAnnounce')
  const isAnnounced = ref(false)
  const renderAnnounceText = ref(false)
  let timer: number | undefined
  let raf1 = 0
  let raf2 = 0

  onMounted(() => {
    if (typeof window !== 'undefined') {
      timer = window.setTimeout(() => {
        timer = undefined
        isAnnounced.value = true
      }, 1000)
    }
    if (typeof requestAnimationFrame === 'function') {
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          renderAnnounceText.value = true
        })
      })
    }
  })

  onBeforeUnmount(() => {
    if (timer !== undefined) window.clearTimeout(timer)
    if (typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  })

  return () => {
    if (!isAnnounced.value && !renderAnnounceText.value) return null
    return (
      <VisuallyHidden role={props.role} aria-live={props.ariaLive}>
        {providerContext.label.value}
        {' '}
        {props.children}
      </VisuallyHidden>
    )
  }
}, 'ToastAnnounce')
