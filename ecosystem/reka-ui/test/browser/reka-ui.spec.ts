import { expect, test } from '@playwright/test'

test.describe('Dialog in a real browser', () => {
  test('traps Tab focus, closes on Escape and returns focus to the trigger', async ({ page }) => {
    await page.goto('/?fixture=dialog')
    const trigger = page.getByTestId('trigger')
    await trigger.click()
    const content = page.getByTestId('content')
    await expect(content).toBeVisible()
    await expect(page.getByTestId('first')).toBeFocused()

    await page.keyboard.press('Shift+Tab')
    await expect(page.getByTestId('close')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByTestId('first')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByTestId('last')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByTestId('close')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByTestId('first')).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('blocks pointer interactions outside and restores the page', async ({ page }) => {
    await page.goto('/?fixture=dialog')
    const trigger = page.getByTestId('trigger')
    await trigger.click()
    await expect(page.getByTestId('content')).toBeVisible()

    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('hidden')
    await expect
      .poll(() => page.evaluate(() => document.body.style.pointerEvents))
      .toBe('none')

    await page.mouse.click(5, 5)
    await expect(page.getByTestId('content')).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('')
    await expect
      .poll(() => page.evaluate(() => document.body.style.pointerEvents))
      .toBe('')
  })

  test('keeps scroll lock until a CSS exit animation finishes', async ({ page }) => {
    await page.goto('/?fixture=dialog-animated')
    const trigger = page.getByTestId('trigger')
    await trigger.click()
    const content = page.getByTestId('content')
    await expect(content).toBeVisible()

    await page.getByTestId('close').click()
    expect(
      await page.evaluate(() => !!document.querySelector('[data-testid="content"]')),
    ).toBe(true)
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('hidden')

    await expect(content).toHaveCount(0, { timeout: 3_000 })
    await expect(trigger).toBeFocused()
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('')
  })

  test('can reopen while the exit animation is still running', async ({ page }) => {
    await page.goto('/?fixture=dialog-animated')
    const trigger = page.getByTestId('trigger')
    await trigger.click()
    const content = page.getByTestId('content')
    await expect(content).toBeVisible()

    await page.getByTestId('close').click()
    await page.waitForTimeout(40)
    await page.evaluate(() => {
      ;(document.querySelector('[data-testid="trigger"]') as HTMLElement).click()
    })

    await page.waitForTimeout(400)
    await expect(content).toBeAttached()
    await expect(content).toHaveAttribute('data-state', 'open')
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden')
    await expect.poll(() => page.evaluate(() => document.body.style.pointerEvents)).toBe('none')
  })
})

test.describe('Tabs and Checkbox keyboard behavior in a real browser', () => {
  test('moves and activates Tabs with real arrow keys', async ({ page }) => {
    await page.goto('/?fixture=tabs')
    const tabs = page.getByRole('tab')
    await tabs.nth(0).click()
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')

    await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(1)).toBeFocused()
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(2)).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(0)).toBeFocused()
    await expect(page.getByRole('tabpanel', { name: 'Overview' })).toBeVisible()
  })

  test('toggles Checkbox with Space but not Enter', async ({ page }) => {
    await page.goto('/?fixture=checkbox')
    const checkbox = page.getByRole('checkbox')
    await checkbox.focus()
    await page.keyboard.press('Space')
    await expect(checkbox).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByTestId('indicator')).toBeVisible()

    await page.keyboard.press('Enter')
    await expect(checkbox).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByTestId('indicator')).toBeVisible()

    await page.keyboard.press('Space')
    await expect(checkbox).toHaveAttribute('aria-checked', 'false')
    await expect(page.getByTestId('indicator')).toHaveCount(0)
  })
})
