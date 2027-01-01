import { describe, expect, it } from 'vitest'
import {
  createMemoryHistory,
  createWebHashHistory,
  createWebHistory,
} from '@actview/router'

describe('@actview/router history', () => {
  it('createMemoryHistory：push / replace / go / listen / destroy', () => {
    const history = createMemoryHistory('/a')
    const events: any[] = []
    const stop = history.listen((to, from, info) => {
      events.push([to, from, info.type, info.delta, info.direction])
    })

    expect(history.location).toBe('/a')
    expect(history.base).toBe('')
    expect(history.createHref('/x?y=1')).toBe('/x?y=1')

    history.push('/b', { step: 1 })
    history.push('/c')
    history.replace('/d', { step: 3 })
    expect(history.location).toBe('/d')
    expect(history.state).toEqual({ step: 3 })
    expect(events).toEqual([
      ['/b', '/a', 'push', 1, 'forward'],
      ['/c', '/b', 'push', 1, 'forward'],
      ['/d', '/c', 'replace', 0, ''],
    ])

    history.go(-1)
    expect(history.location).toBe('/b')
    expect(events.at(-1)).toEqual(['/b', '/d', 'pop', -1, 'back'])

    history.go(-1)
    expect(history.location).toBe('/a')
    expect(events.at(-1)).toEqual(['/a', '/b', 'pop', -1, 'back'])

    // 到达边界后不再产生无意义事件
    const count = events.length
    history.go(-1)
    expect(events).toHaveLength(count)

    history.go(2)
    expect(history.location).toBe('/d')
    expect(events.at(-1)).toEqual(['/d', '/a', 'pop', 2, 'forward'])

    // 浏览器 pop 恢复时使用 go(delta, false) 不通知
    history.go(-1, false)
    expect(history.location).toBe('/b')
    expect(events.at(-1)).toEqual(['/d', '/a', 'pop', 2, 'forward'])

    stop()
    history.push('/z')
    expect(events).toHaveLength(6)

    history.destroy()
    expect(history.location).toBe('/a')
  })

  it('createWebHistory：location / href / pushState / popstate', () => {
    window.history.replaceState(null, '', '/base/home')
    const history = createWebHistory('/base')
    const events: any[] = []
    history.listen((to, from, info) => {
      events.push([to, from, info.type, info.delta])
    })

    try {
      expect(history.base).toBe('/base')
      expect(history.location).toBe('/home')
      expect(history.createHref('/about?x=1')).toBe('/base/about?x=1')

      history.push('/about', { foo: 1 })
      expect(window.location.pathname).toBe('/base/about')
      expect(history.location).toBe('/about')
      expect(history.state.foo).toBe(1)
      expect(events.at(-1)).toEqual([
        '/about',
        '/home',
        'push',
        1,
      ])

      history.replace('/contact')
      expect(window.location.pathname).toBe('/base/contact')
      expect(history.location).toBe('/contact')
      expect(events.at(-1)).toEqual([
        '/contact',
        '/about',
        'replace',
        0,
      ])

      const aboutPosition = history.state.__avPosition
      window.history.replaceState(
        { ...history.state, __avPosition: aboutPosition - 1 },
        '',
        '/base/home',
      )
      window.dispatchEvent(new Event('popstate'))
      expect(history.location).toBe('/home')
      expect(events.at(-1)).toEqual([
        '/home',
        '/contact',
        'pop',
        -1,
      ])
    } finally {
      history.destroy()
      window.history.replaceState(null, '', '/')
    }
  })

  it('createWebHashHistory：location / hash / href', () => {
    window.history.replaceState(null, '', '/')
    const history = createWebHashHistory()
    try {
      expect(history.location).toBe('/')
      expect(history.createHref('/bar')).toBe('#/bar')

      history.push('/foo?x=1#part')
      expect(window.location.hash).toBe('#/foo?x=1#part')
      expect(history.location).toBe('/foo?x=1#part')
      expect(window.location.pathname).toBe('/')

      history.replace('/baz')
      expect(history.location).toBe('/baz')
      expect(window.location.hash).toBe('#/baz')
    } finally {
      history.destroy()
      window.history.replaceState(null, '', '/')
    }
  })
})
