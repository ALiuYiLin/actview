import { inBrowser, useRoute } from '@actview/vitepress'
import { ref, watch } from 'actview'
import type { InjectionKey } from '@actview/vitepress'

// 模块级状态：VPNav 与移动端菜单里的各个链接必须共享同一个屏幕开关，
// 否则链接里的 closeScreen 只会修改各自新建的 ref，无法关闭抽屉。
const isScreenOpen = ref(false)

function openScreen() {
  isScreenOpen.value = true
  if (inBrowser) window.addEventListener('resize', closeScreenOnTabletWindow)
}

function closeScreen() {
  isScreenOpen.value = false
  // Route watchers may run during SSR (for example while rendering several
  // pages); there is no window in that environment.
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', closeScreenOnTabletWindow)
  }
}

function toggleScreen() {
  isScreenOpen.value ? closeScreen() : openScreen()
}

/**
 * Close screen when the user resizes the window wider than tablet size.
 */
function closeScreenOnTabletWindow() {
  window.outerWidth >= 768 && closeScreen()
}

let watchersRegistered = false

export function useNav() {
  if (inBrowser && !watchersRegistered) {
    watchersRegistered = true
    const route = useRoute()
    watch(() => route.path, closeScreen)
  }

  return {
    isScreenOpen,
    openScreen,
    closeScreen,
    toggleScreen
  }
}

export interface NavExposedMethods {
  closeScreen: () => void
}

export const navInjectionKey: InjectionKey<NavExposedMethods> = Symbol('nav')
