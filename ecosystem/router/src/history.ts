// ============================================================
// History 抽象
//   createMemoryHistory  内存模式（测试 / SSR）
//   createWebHistory     History API（pushState + popstate）
//   createWebHashHistory Hash 模式
// ============================================================

import type {
  HistoryListener,
  HistoryNavigationInfo,
  HistoryState,
  RouterHistory,
} from './types'

const isBrowser =
  typeof window !== 'undefined' &&
  typeof window.history !== 'undefined' &&
  typeof window.location !== 'undefined'

const POSITION_KEY = '__avPosition'

function removeTrailingSlash(path: string): string {
  return path.replace(/\/$/, '')
}

function normalizeBase(base?: string): string {
  if (!base) {
    if (isBrowser) {
      const baseElement = document.querySelector('base')
      base = baseElement?.getAttribute('href') || '/'
      base = base.replace(/^\w+:\/\/[^/]+/, '')
    } else {
      base = '/'
    }
  }
  if (base[0] !== '/' && base[0] !== '#') base = '/' + base
  return removeTrailingSlash(base)
}

function stripBase(pathname: string, base: string): string {
  if (!base || !pathname.toLowerCase().startsWith(base.toLowerCase())) {
    return pathname
  }
  return pathname.slice(base.length) || '/'
}

function createCurrentLocation(base: string, location: Location): string {
  const { pathname, search, hash } = location
  const hashPos = base.indexOf('#')
  if (hashPos > -1) {
    let slicePos = hash.includes(base.slice(hashPos))
      ? base.slice(hashPos).length
      : 1
    let pathFromHash = hash.slice(slicePos)
    if (pathFromHash[0] !== '/') pathFromHash = '/' + pathFromHash
    return stripBase(pathFromHash, '')
  }
  return stripBase(pathname, base) + search + hash
}

/** 拼接 history base 与位置，得到可放进 href / pushState 的地址 */
function createHref(base: string, location: string): string {
  return base.replace(/^[^#]+#/, '#') + location
}

function isPosition(state: any): state is { [POSITION_KEY]: number } {
  return (
    !!state &&
    typeof state === 'object' &&
    typeof state[POSITION_KEY] === 'number'
  )
}

function withPosition(
  state: HistoryState | undefined,
  position: number,
): HistoryState {
  return { ...(state || {}), [POSITION_KEY]: position }
}

// ============================================================
// 内存 history
// ============================================================

/**
 * 创建内存 history。
 * @param initial 初始位置（旧版 @actview/router 兼容语义），默认 "/"
 */
export function createMemoryHistory(initial = '/'): RouterHistory {
  const initialLocation = initial || '/'
  let listeners = new Set<HistoryListener>()
  let entries: Array<{ location: string; state: HistoryState }> = [
    { location: initialLocation, state: {} },
  ]
  let position = 0

  const history: RouterHistory = {
    base: '',

    get location() {
      return entries[position].location
    },

    get state() {
      return entries[position].state
    },

    createHref(to: string) {
      return to
    },

    push(to: string, state: HistoryState = {}) {
      const from = history.location
      // 丢弃当前位置之后的前进记录
      if (position + 1 < entries.length) entries.splice(position + 1)
      entries.push({ location: to, state: state ?? {} })
      position = entries.length - 1
      for (const listener of listeners) {
        listener(history.location, from, {
          type: 'push',
          delta: 1,
          direction: 'forward',
        })
      }
    },

    replace(to: string, state: HistoryState = {}) {
      const from = history.location
      entries[position] = { location: to, state: state ?? {} }
      for (const listener of listeners) {
        listener(history.location, from, {
          type: 'replace',
          delta: 0,
          direction: '',
        })
      }
    },

    go(delta: number, triggerListeners = true) {
      const fromPosition = position
      const from = history.location
      position = Math.max(
        0,
        Math.min(position + delta, entries.length - 1),
      )
      const actualDelta = position - fromPosition
      if (!actualDelta) return

      if (triggerListeners) {
        const info: HistoryNavigationInfo = {
          type: 'pop',
          delta: actualDelta,
          direction: actualDelta > 0 ? 'forward' : 'back',
        }
        for (const listener of listeners) {
          listener(history.location, from, info)
        }
      }
    },

    listen(callback: HistoryListener) {
      listeners.add(callback)
      return () => {
        listeners.delete(callback)
      }
    },

    destroy() {
      listeners = new Set()
      entries = [{ location: initialLocation, state: {} }]
      position = 0
    },
  }

  return history
}

// ============================================================
// 浏览器 history
// ============================================================

/** HTML5 history；base 可含 `#` 以支持 hash 模式 */
export function createWebHistory(base?: string): RouterHistory {
  if (!isBrowser) {
    throw new Error(
      '[actview/router] createWebHistory 只能在浏览器中使用；SSR 请使用 createMemoryHistory',
    )
  }

  const normalizedBase = normalizeBase(base)
  const browserHistory = window.history
  const browserLocation = window.location

  let currentLocation =
    readonlyCurrentLocation() || '/'
  let currentState: HistoryState = {}
  let currentPosition = 0

  // 保证初始历史项也带有位置信息，使浏览器后退到它时能够计算 delta。
  const initialState = browserHistory.state as HistoryState | null
  if (isPosition(initialState)) {
    currentState = initialState
    currentPosition = initialState[POSITION_KEY]
  } else {
    currentState = withPosition(initialState || {}, 0)
    try {
      browserHistory.replaceState(currentState, '', browserLocation.href)
    } catch {
      // 某些受限环境不允许 replaceState，忽略即可。
    }
  }

  let listeners = new Set<HistoryListener>()
  let pausedLocation: string | null = null

  function readonlyCurrentLocation(): string {
    return createCurrentLocation(normalizedBase, window.location)
  }

  function changeLocation(
    to: string,
    state: HistoryState,
    replace: boolean,
  ): void {
    const hashIndex = normalizedBase.indexOf('#')
    const baseTag = document.querySelector('base')
    const url =
      hashIndex > -1
        ? (browserLocation.host && baseTag
            ? normalizedBase
            : normalizedBase.slice(hashIndex)) + to
        : browserLocation.protocol +
          '//' +
          browserLocation.host +
          normalizedBase +
          to

    try {
      browserHistory[replace ? 'replaceState' : 'pushState'](
        state,
        '',
        url,
      )
    } catch {
      // 原始记录可能包含无法序列化的内容，退化为整页导航。
      if (replace) browserLocation.replace(url)
      else browserLocation.assign(url)
    }
  }

  function replace(
    to: string,
    state: HistoryState = {},
  ): void {
    const from = currentLocation
    const nextState = withPosition(state, currentPosition)
    changeLocation(to, nextState, true)
    currentLocation = to
    currentState = nextState
    for (const listener of listeners) {
      listener(currentLocation, from, {
        type: 'replace',
        delta: 0,
        direction: '',
      })
    }
  }

  function push(to: string, state: HistoryState = {}): void {
    const from = currentLocation
    const nextPosition = currentPosition + 1
    const nextState = withPosition(state, nextPosition)
    changeLocation(to, nextState, false)
    currentLocation = to
    currentState = nextState
    currentPosition = nextPosition
    for (const listener of listeners) {
      listener(currentLocation, from, {
        type: 'push',
        delta: 1,
        direction: 'forward',
      })
    }
  }

  function go(delta: number, triggerListeners = true): void {
    if (!triggerListeners) {
      // Vue Router 的 pause 语义：忽略紧接着到达、且来源匹配的 pop。
      pausedLocation = readonlyCurrentLocation()
    }
    browserHistory.go(delta)
  }

  function popStateHandler(): void {
    const to = readonlyCurrentLocation()
    const from = currentLocation
    const state = browserHistory.state as HistoryState | null

    let delta = 0
    if (state) {
      currentLocation = to
      currentState = state

      if (pausedLocation === from) {
        pausedLocation = null
        // 仍然同步位置状态，但不通知 router。
        if (isPosition(state)) currentPosition = state[POSITION_KEY]
        return
      }

      if (isPosition(state)) {
        delta = state[POSITION_KEY] - currentPosition
        currentPosition = state[POSITION_KEY]
      }
    } else {
      currentLocation = to
      currentState = {}
      if (pausedLocation === from) {
        pausedLocation = null
        return
      }
    }

    const info: HistoryNavigationInfo = {
      type: 'pop',
      delta,
      direction: delta > 0 ? 'forward' : delta < 0 ? 'back' : '',
    }
    for (const listener of listeners) {
      listener(to, from, info)
    }
  }

  window.addEventListener('popstate', popStateHandler)

  const history: RouterHistory = {
    base: normalizedBase,

    get location() {
      return currentLocation
    },

    get state() {
      return currentState
    },

    createHref(to: string) {
      return createHref(normalizedBase, to)
    },

    push,
    replace,
    go,

    listen(callback: HistoryListener) {
      listeners.add(callback)
      return () => {
        listeners.delete(callback)
      }
    },

    destroy() {
      listeners = new Set()
      window.removeEventListener('popstate', popStateHandler)
    },
  }

  return history
}

/**
 * Hash history。未传 base 时使用当前位置的 pathname + search。
 * 例如 `/app#/user/1`。
 */
export function createWebHashHistory(base?: string): RouterHistory {
  if (!isBrowser) {
    throw new Error(
      '[actview/router] createWebHashHistory 只能在浏览器中使用；SSR 请使用 createMemoryHistory',
    )
  }

  const loc = window.location
  let normalized = loc.host
    ? base || loc.pathname + loc.search
    : ''
  if (!normalized.includes('#')) normalized += '#'
  return createWebHistory(normalized)
}
