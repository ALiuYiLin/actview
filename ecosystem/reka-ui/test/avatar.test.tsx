import { afterEach, describe, expect, it } from 'vitest'
import { ref } from 'actview'
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
} from '@actview/reka-ui/avatar'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

describe('Avatar', () => {
  it('shows fallback while loading and reveals the image after load', async () => {
    const statuses: string[] = []
    const { host } = mountView(() => (
      <AvatarRoot>
        <AvatarImage
          data-testid="image"
          src="https://example.test/avatar.png"
          alt="Ada Lovelace"
          onLoadingStatusChange={(status) => statuses.push(status)}
        />
        <AvatarFallback data-testid="fallback">AL</AvatarFallback>
      </AvatarRoot>
    ))
    await flush()
    const image = host.querySelector<HTMLImageElement>('[data-testid="image"]')!
    const fallback = host.querySelector<HTMLElement>(
      '[data-testid="fallback"]',
    )!

    expect(image.getAttribute('role')).toBe('img')
    expect(image.getAttribute('alt')).toBe('Ada Lovelace')
    expect(image.style.display).toBe('none')
    expect(fallback.textContent).toBe('AL')
    expect(statuses[0]).toBe('idle')

    image.dispatchEvent(new Event('load'))
    await flush()
    expect(image.style.display).toBe('')
    expect(host.querySelector('[data-testid="fallback"]')).toBeNull()
    expect(statuses.at(-1)).toBe('loaded')
  })

  it('keeps the fallback when the image errors', async () => {
    const statuses: string[] = []
    const { host } = mountView(() => (
      <AvatarRoot>
        <AvatarImage
          data-testid="image"
          src="https://example.test/broken.png"
          alt="Broken"
          onLoadingStatusChange={(status) => statuses.push(status)}
        />
        <AvatarFallback data-testid="fallback">Fallback</AvatarFallback>
      </AvatarRoot>
    ))
    await flush()
    const image = host.querySelector<HTMLImageElement>('[data-testid="image"]')!
    image.dispatchEvent(new Event('error'))
    await flush()

    expect(image.style.display).toBe('none')
    expect(host.querySelector('[data-testid="fallback"]')?.textContent).toBe(
      'Fallback',
    )
    expect(statuses.at(-1)).toBe('error')
  })

  it('delays fallback rendering when delayMs is set', async () => {
    const { host } = mountView(() => (
      <AvatarRoot>
        <AvatarImage src="https://example.test/slow.png" alt="Slow" />
        <AvatarFallback data-testid="delayed" delayMs={30}>
          Delayed
        </AvatarFallback>
      </AvatarRoot>
    ))
    await flush()
    expect(host.querySelector('[data-testid="delayed"]')).toBeNull()
    await new Promise((resolve) => setTimeout(resolve, 40))
    await flush()
    expect(host.querySelector('[data-testid="delayed"]')?.textContent).toBe(
      'Delayed',
    )
  })

  it('restores the fallback when the image unmounts and hides it again after remount loads', async () => {
    function App() {
      const showImage = ref(true)
      return (
        <div>
          <button
            data-testid="toggle-image"
            onClick={() => {
              showImage.value = !showImage.value
            }}
          >
            toggle
          </button>
          <AvatarRoot>
            {showImage.value && (
              <AvatarImage
                data-testid="image"
                src="https://example.test/avatar.png"
                alt="Ada"
              />
            )}
            <AvatarFallback data-testid="fallback">AL</AvatarFallback>
          </AvatarRoot>
        </div>
      )
    }
    const { host } = mount(App)
    const toggle = host.querySelector<HTMLElement>(
      '[data-testid="toggle-image"]',
    )!
    await flush()
    let image = host.querySelector<HTMLImageElement>('[data-testid="image"]')!
    image.dispatchEvent(new Event('load'))
    await flush()
    expect(host.querySelector('[data-testid="fallback"]')).toBeNull()

    toggle.click()
    await flush()
    expect(host.querySelector('[data-testid="fallback"]')).not.toBeNull()
    expect(host.querySelector('[data-testid="image"]')).toBeNull()

    toggle.click()
    await flush()
    image = host.querySelector<HTMLImageElement>('[data-testid="image"]')!
    expect(image.style.display).toBe('none')
    expect(host.querySelector('[data-testid="fallback"]')).not.toBeNull()
    image.dispatchEvent(new Event('load'))
    await flush()
    expect(host.querySelector('[data-testid="fallback"]')).toBeNull()
  })
})
