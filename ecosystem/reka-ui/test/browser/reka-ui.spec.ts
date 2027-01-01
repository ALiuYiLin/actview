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

test.describe('Batch 1 controls in a real browser', () => {
  test('toggles Toggle and Switch once per Enter or Space press', async ({ page }) => {
    await page.goto('/?fixture=toggle-switch')
    const toggle = page.getByRole('button', { name: 'Bold' })
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await expect(toggle).toHaveText('on')
    await page.keyboard.press('Space')
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await expect(toggle).toHaveText('off')

    const switchControl = page.getByRole('switch', { name: 'Airplane mode' })
    await switchControl.focus()
    await page.keyboard.press('Enter')
    await expect(switchControl).toHaveAttribute('aria-checked', 'true')
    await page.keyboard.press('Enter')
    await expect(switchControl).toHaveAttribute('aria-checked', 'false')
    await page.keyboard.press('Space')
    await expect(switchControl).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByTestId('switch-thumb')).toHaveText('ON')
  })

  test('loads AvatarImage in a real browser and keeps fallback for a broken image', async ({ page }) => {
    await page.goto('/?fixture=avatar')
    const image = page.getByTestId('avatar-image')
    await expect(image).toBeVisible()
    await expect(page.getByTestId('avatar-ok').getByTestId('avatar-fallback')).toHaveCount(0)

    const broken = page.getByTestId('broken-image')
    await expect(broken).toBeHidden()
    await expect(page.getByTestId('broken-fallback')).toHaveText('FB')
  })
})

test.describe('Batch 2 groups and disclosures in a real browser', () => {
  test('toggles Collapsible and moves through Accordion triggers with real keys', async ({ page }) => {
    await page.goto('/?fixture=collapsible-accordion')
    const trigger = page.getByTestId('collapsible-trigger')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByTestId('collapsible-content')).toHaveCount(0)
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByTestId('collapsible-content')).toBeVisible()
    await trigger.click()
    await expect(page.getByTestId('collapsible-content')).toHaveCount(0)

    const size = page.getByTestId('accordion-size')
    const ship = page.getByTestId('accordion-ship')
    await expect(size).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByTestId('accordion-size-content')).toBeVisible()
    await size.focus()
    await page.keyboard.press('ArrowDown')
    await expect(ship).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(ship).toHaveAttribute('aria-expanded', 'true')
    await expect(size).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByTestId('accordion-ship-content')).toBeVisible()
    await page.keyboard.press('Space')
    await expect(ship).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByTestId('accordion-ship-content')).toHaveCount(0)
  })

  test('coordinates Toolbar and ToggleGroup roving focus and RadioGroup selection', async ({ page }) => {
    await page.goto('/?fixture=radio-toggle-toolbar')
    const toolbarButton = page.getByTestId('toolbar-button')
    const left = page.getByTestId('toolbar-left')
    const center = page.getByTestId('toolbar-center')
    const right = page.getByTestId('toolbar-right')

    await expect(center).toHaveAttribute('aria-pressed', 'true')
    await expect(toolbarButton).toHaveAttribute('tabindex', '0')
    await expect(center).toHaveAttribute('tabindex', '-1')
    await toolbarButton.focus()
    await page.keyboard.press('ArrowRight')
    await expect(left).toBeFocused()
    await page.keyboard.press('Space')
    await expect(left).toHaveAttribute('aria-pressed', 'true')
    await expect(center).toHaveAttribute('aria-pressed', 'false')
    await page.keyboard.press('ArrowRight')
    await expect(center).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(right).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(right).toHaveAttribute('aria-pressed', 'true')

    const a = page.getByTestId('radio-a')
    const b = page.getByTestId('radio-b')
    await expect(a).toHaveAttribute('aria-checked', 'true')
    await a.focus()
    await page.keyboard.press('ArrowDown')
    await expect(b).toBeFocused()
    await expect(b).toHaveAttribute('aria-checked', 'true')
    await expect(a).toHaveAttribute('aria-checked', 'false')
    await page.keyboard.press('ArrowDown')
    await expect(a).toBeFocused()
    await expect(a).toHaveAttribute('aria-checked', 'true')
  })

  test('toggles a parent CheckboxGroup while keeping disabled checked values', async ({ page }) => {
    await page.goto('/?fixture=checkbox-group')
    const parent = page.getByTestId('group-parent')
    const a = page.getByTestId('group-a')
    const b = page.getByTestId('group-b')
    const c = page.getByTestId('group-c')

    await expect(parent).toHaveAttribute('aria-checked', 'mixed')
    await expect(parent).toHaveAttribute(
      'aria-controls',
      'group-a group-b group-c',
    )
    await expect(c).toHaveAttribute('aria-checked', 'true')
    await expect(c).toBeDisabled()

    await parent.click()
    await expect(parent).toHaveAttribute('aria-checked', 'true')
    await expect(a).toHaveAttribute('aria-checked', 'true')
    await expect(b).toHaveAttribute('aria-checked', 'true')
    await expect(c).toHaveAttribute('aria-checked', 'true')

    await parent.click()
    await expect(parent).toHaveAttribute('aria-checked', 'mixed')
    await expect(a).toHaveAttribute('aria-checked', 'false')
    await expect(b).toHaveAttribute('aria-checked', 'false')
    await expect(c).toHaveAttribute('aria-checked', 'true')

    await a.focus()
    await page.keyboard.press('ArrowDown')
    await expect(b).toBeFocused()
    await page.keyboard.press('Space')
    await expect(b).toHaveAttribute('aria-checked', 'true')
  })

  test('measures TabsIndicator and updates it after the active tab changes', async ({ page }) => {
    await page.goto('/?fixture=tabs-indicator')
    const indicator = page.getByTestId('tabs-indicator')
    await expect(indicator).toBeAttached()

    const read = () => page.evaluate(() => {
      const node = document.querySelector<HTMLElement>(
        '[data-testid="tabs-indicator"]',
      )
      const active = document.querySelector<HTMLElement>(
        '[role="tab"][data-state="active"]',
      )
      if (!node || !active) return null
      const style = getComputedStyle(node)
      return {
        size: style.getPropertyValue('--reka-tabs-indicator-size').trim(),
        thickness: style
          .getPropertyValue('--reka-tabs-indicator-thickness')
          .trim(),
        position: style
          .getPropertyValue('--reka-tabs-indicator-position')
          .trim(),
        activeWidth: `${active.offsetWidth}px`,
        activeHeight: `${active.offsetHeight}px`,
        activeLeft: `${active.offsetLeft}px`,
        boxWidth: node.getBoundingClientRect().width,
        activeBoxWidth: active.getBoundingClientRect().width,
        activeLabel: active.textContent,
      }
    })

    await expect
      .poll(async () => {
        const measurement = await read()
        return measurement
          ? measurement.size === measurement.activeWidth &&
            measurement.thickness === measurement.activeHeight &&
            measurement.position === measurement.activeLeft
          : false
      })
      .toBe(true)
    const before = await read()
    expect(before).not.toBeNull()
    expect(before!.activeLabel).toBe('Overview')
    expect(Math.abs(before!.boxWidth - before!.activeBoxWidth)).toBeLessThanOrEqual(1)

    await page.getByRole('tab', { name: 'Analytics and reports' }).click()
    await expect(page.getByRole('tab', { name: 'Analytics and reports' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect
      .poll(async () => {
        const measurement = await read()
        return measurement
          ? measurement.activeLabel === 'Analytics and reports' &&
            measurement.size === measurement.activeWidth &&
            measurement.thickness === measurement.activeHeight &&
            measurement.position === measurement.activeLeft
          : false
      })
      .toBe(true)
    const after = await read()
    expect(after).not.toBeNull()
    expect(after!.size).not.toBe(before!.size)
    expect(after!.position).not.toBe(before!.position)
  })
})

test.describe('Batch 3 overlays and Popper in a real browser', () => {
  test('keeps AlertDialog modal, focuses Cancel and ignores overlay dismissal', async ({ page }) => {
    await page.goto('/?fixture=alert-dialog')
    const trigger = page.getByTestId('alert-trigger')
    await trigger.click()
    const content = page.getByTestId('alert-content')
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('role', 'alertdialog')
    await expect(page.getByTestId('alert-cancel')).toBeFocused()
    await expect
      .poll(() => page.evaluate(() => document.body.style.pointerEvents))
      .toBe('none')

    await page.mouse.click(5, 5)
    await page.waitForTimeout(60)
    await expect(content).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('positions Popover content and arrow from the trigger and restores focus', async ({ page }) => {
    await page.goto('/?fixture=popover')
    const trigger = page.getByTestId('popover-trigger')
    const content = page.getByTestId('popover-content')
    const triggerBox = await trigger.boundingBox()
    await trigger.click()
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('data-side', 'bottom')
    await expect(content).toHaveAttribute('data-align', 'center')
    await expect(page.getByTestId('popover-first')).toBeFocused()
    const contentBox = await content.boundingBox()
    if (!triggerBox || !contentBox) throw new Error('Popover was not measurable')
    const gap = contentBox.y - (triggerBox.y + triggerBox.height)
    expect(gap).toBeGreaterThanOrEqual(11)
    expect(gap).toBeLessThanOrEqual(16)
    await expect(page.getByTestId('popover-arrow')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('keeps HoverCard open across the trigger-to-content pointer move and closes after leaving', async ({ page }) => {
    await page.goto('/?fixture=hover-card')
    const trigger = page.getByTestId('hover-trigger')
    const content = page.getByTestId('hover-content')
    await expect(content).toHaveCount(0)
    await trigger.hover()
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('data-side', 'bottom')
    await expect(page.getByTestId('hover-link')).toHaveAttribute('tabindex', '-1')

    await content.hover()
    await page.waitForTimeout(180)
    await expect(content).toBeVisible()
    await page.mouse.move(5, 5)
    await expect(content).toHaveCount(0, { timeout: 2_000 })
  })

  test('opens Tooltip on focus and hover, places it to the requested side and closes on pointer exit', async ({ page }) => {
    await page.goto('/?fixture=tooltip')
    const trigger = page.getByTestId('tooltip-trigger')
    const content = page.getByTestId('tooltip-content')
    await trigger.focus()
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('role', 'tooltip')
    const describedBy = await trigger.getAttribute('aria-describedby')
    await expect(content).toHaveAttribute('id', describedBy ?? '')
    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)

    await trigger.hover()
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('data-side', 'right')
    const triggerBox = await trigger.boundingBox()
    const contentBox = await content.boundingBox()
    if (!triggerBox || !contentBox) throw new Error('Tooltip was not measurable')
    expect(contentBox.x).toBeGreaterThan(triggerBox.x + triggerBox.width)
    await expect(page.getByTestId('tooltip-arrow')).toBeVisible()

    await content.hover()
    await page.waitForTimeout(220)
    await expect(content).toBeVisible()
    await page.mouse.move(5, 5)
    await expect(content).toHaveCount(0, { timeout: 2_000 })
  })
})
