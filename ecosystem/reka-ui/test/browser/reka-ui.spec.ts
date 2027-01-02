import { expect, test } from '@playwright/test'

test.describe('Dialog in a real browser', () => {
  test('traps Tab focus, closes on Escape and returns focus to the trigger', async ({
    page,
  }) => {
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

  test('blocks pointer interactions outside and restores the page', async ({
    page,
  }) => {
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

  test('keeps scroll lock until a CSS exit animation finishes', async ({
    page,
  }) => {
    await page.goto('/?fixture=dialog-animated')
    const trigger = page.getByTestId('trigger')
    await trigger.click()
    const content = page.getByTestId('content')
    await expect(content).toBeVisible()

    await page.getByTestId('close').click()
    expect(
      await page.evaluate(
        () => !!document.querySelector('[data-testid="content"]'),
      ),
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

  test('can reopen while the exit animation is still running', async ({
    page,
  }) => {
    await page.goto('/?fixture=dialog-animated')
    const trigger = page.getByTestId('trigger')
    await trigger.click()
    const content = page.getByTestId('content')
    await expect(content).toBeVisible()

    await page.getByTestId('close').click()
    await page.waitForTimeout(40)
    await page.evaluate(() => {
      ;(
        document.querySelector('[data-testid="trigger"]') as HTMLElement
      ).click()
    })

    await page.waitForTimeout(400)
    await expect(content).toBeAttached()
    await expect(content).toHaveAttribute('data-state', 'open')
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('hidden')
    await expect
      .poll(() => page.evaluate(() => document.body.style.pointerEvents))
      .toBe('none')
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
  test('toggles Toggle and Switch once per Enter or Space press', async ({
    page,
  }) => {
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

  test('loads AvatarImage in a real browser and keeps fallback for a broken image', async ({
    page,
  }) => {
    await page.goto('/?fixture=avatar')
    const image = page.getByTestId('avatar-image')
    await expect(image).toBeVisible()
    await expect(
      page.getByTestId('avatar-ok').getByTestId('avatar-fallback'),
    ).toHaveCount(0)

    const broken = page.getByTestId('broken-image')
    await expect(broken).toBeHidden()
    await expect(page.getByTestId('broken-fallback')).toHaveText('FB')
  })
})

test.describe('Batch 2 groups and disclosures in a real browser', () => {
  test('toggles Collapsible and moves through Accordion triggers with real keys', async ({
    page,
  }) => {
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

  test('coordinates Toolbar and ToggleGroup roving focus and RadioGroup selection', async ({
    page,
  }) => {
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

  test('toggles a parent CheckboxGroup while keeping disabled checked values', async ({
    page,
  }) => {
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

  test('measures TabsIndicator and updates it after the active tab changes', async ({
    page,
  }) => {
    await page.goto('/?fixture=tabs-indicator')
    const indicator = page.getByTestId('tabs-indicator')
    await expect(indicator).toBeAttached()

    const read = () =>
      page.evaluate(() => {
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
    expect(
      Math.abs(before!.boxWidth - before!.activeBoxWidth),
    ).toBeLessThanOrEqual(1)

    await page.getByRole('tab', { name: 'Analytics and reports' }).click()
    await expect(
      page.getByRole('tab', { name: 'Analytics and reports' }),
    ).toHaveAttribute('aria-selected', 'true')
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
  test('keeps AlertDialog modal, focuses Cancel and ignores overlay dismissal', async ({
    page,
  }) => {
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

  test('positions Popover content and arrow from the trigger and restores focus', async ({
    page,
  }) => {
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
    if (!triggerBox || !contentBox)
      throw new Error('Popover was not measurable')
    const gap = contentBox.y - (triggerBox.y + triggerBox.height)
    expect(gap).toBeGreaterThanOrEqual(11)
    expect(gap).toBeLessThanOrEqual(16)
    await expect(page.getByTestId('popover-arrow')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('keeps HoverCard open across the trigger-to-content pointer move and closes after leaving', async ({
    page,
  }) => {
    await page.goto('/?fixture=hover-card')
    const trigger = page.getByTestId('hover-trigger')
    const content = page.getByTestId('hover-content')
    await expect(content).toHaveCount(0)
    await trigger.hover()
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('data-side', 'bottom')
    await expect(page.getByTestId('hover-link')).toHaveAttribute(
      'tabindex',
      '-1',
    )

    await content.hover()
    await page.waitForTimeout(180)
    await expect(content).toBeVisible()
    await page.mouse.move(5, 5)
    await expect(content).toHaveCount(0, { timeout: 2_000 })
  })

  test('opens Tooltip on focus and hover, places it to the requested side and closes on pointer exit', async ({
    page,
  }) => {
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
    if (!triggerBox || !contentBox)
      throw new Error('Tooltip was not measurable')
    expect(contentBox.x).toBeGreaterThan(triggerBox.x + triggerBox.width)
    await expect(page.getByTestId('tooltip-arrow')).toBeVisible()

    await content.hover()
    await page.waitForTimeout(220)
    await expect(content).toBeVisible()
    await page.mouse.move(5, 5)
    await expect(content).toHaveCount(0, { timeout: 2_000 })
  })
})

test.describe('Wave 2 components in a real browser', () => {
  test('Select positions its list, selects by click and keyboard and restores focus', async ({
    page,
  }) => {
    await page.goto('/?fixture=select')
    const trigger = page.getByTestId('select-trigger')
    const content = page.getByTestId('select-content')
    const value = page.getByTestId('select-value')
    await expect(value).toHaveText('Apple')
    await trigger.click()
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('role', 'listbox')
    await expect(content).toHaveAttribute('data-side', 'bottom')
    await expect(page.getByTestId('select-apple')).toBeFocused()

    const triggerBox = await trigger.boundingBox()
    if (!triggerBox) throw new Error('Select trigger was not measurable')
    await expect
      .poll(async () => {
        const box = await content.boundingBox()
        if (!box) return -1
        return Math.round(box.y - (triggerBox.y + triggerBox.height))
      })
      .toBeGreaterThanOrEqual(3)
    const gap = await expect
      .poll(async () => {
        const box = await content.boundingBox()
        if (!box) return -1
        return Math.round(box.y - (triggerBox.y + triggerBox.height))
      })
      .toBeLessThanOrEqual(12)
    void gap
    const contentBox = await content.boundingBox()
    if (!contentBox) throw new Error('Select content was not measurable')
    expect(Math.abs(contentBox.width - triggerBox.width)).toBeLessThanOrEqual(2)

    await page.getByTestId('select-banana').click()
    await expect(content).toHaveCount(0)
    await expect(value).toHaveText('Banana')
    await expect(trigger).toBeFocused()
    await expect(page.locator('select[name="fruit"]')).toHaveValue('Banana')

    await page.keyboard.press('ArrowDown')
    await expect(content).toBeVisible()
    await expect(page.getByTestId('select-banana')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByTestId('select-cherry')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(content).toHaveCount(0)
    await expect(value).toHaveText('Cherry')
    await expect(trigger).toBeFocused()
  })

  test('Combobox positions its popup, filters while typing and selects with the keyboard', async ({
    page,
  }) => {
    await page.goto('/?fixture=combobox')
    const input = page.getByTestId('combo-input')
    const trigger = page.getByTestId('combo-trigger')
    const content = page.getByTestId('combo-content')
    await expect(input).toHaveValue('Apple')
    const anchor = page.getByTestId('combo-anchor')
    await trigger.click()
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('role', 'listbox')
    await expect(input).toBeFocused()

    const anchorBox = await anchor.boundingBox()
    if (!anchorBox) throw new Error('Combobox anchor was not measurable')
    await expect
      .poll(async () => {
        const box = await content.boundingBox()
        if (!box) return -1
        return Math.round(box.y - (anchorBox.y + anchorBox.height))
      })
      .toBeGreaterThanOrEqual(3)
    const contentBox = await content.boundingBox()
    if (!contentBox) throw new Error('Combobox content was not measurable')
    expect(contentBox.width).toBeGreaterThanOrEqual(anchorBox.width - 2)

    await input.fill('ban')
    await expect(page.getByTestId('combo-banana')).toBeVisible()
    await expect(page.getByTestId('combo-apple')).toHaveCount(0)
    await expect(page.getByTestId('combo-cherry')).toHaveCount(0)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(content).toHaveCount(0)
    await expect(input).toHaveValue('Banana')
    await expect(input).toBeFocused()

    await page.keyboard.press('ArrowDown')
    await expect(content).toBeVisible()
    await expect(page.getByTestId('combo-banana')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await page.mouse.click(5, 5)
    await expect(content).toHaveCount(0)
  })

  test('Slider responds to keyboard and pointer dragging in a real layout', async ({
    page,
  }) => {
    await page.goto('/?fixture=slider')
    const thumb = page.getByTestId('slider-thumb')
    const track = page.getByTestId('slider-track')
    await expect(thumb).toHaveAttribute('aria-valuenow', '30')
    await thumb.focus()
    await page.keyboard.press('ArrowRight')
    await expect(thumb).toHaveAttribute('aria-valuenow', '40')
    await page.keyboard.press('End')
    await expect(thumb).toHaveAttribute('aria-valuenow', '100')
    await page.keyboard.press('Home')
    await expect(thumb).toHaveAttribute('aria-valuenow', '0')

    const trackBox = await track.boundingBox()
    if (!trackBox) throw new Error('Slider track was not measurable')
    const thumbBox = await thumb.boundingBox()
    if (!thumbBox) throw new Error('Slider thumb was not measurable')
    await page.mouse.move(
      thumbBox.x + thumbBox.width / 2,
      thumbBox.y + thumbBox.height / 2,
    )
    await page.mouse.down()
    await page.mouse.move(
      trackBox.x + trackBox.width * 0.75,
      trackBox.y + trackBox.height / 2,
      { steps: 4 },
    )
    await page.mouse.up()
    await expect.poll(() => thumb.getAttribute('aria-valuenow')).toBe('80')
  })

  test('ScrollArea shows its scrollbar and scrolls with wheel and thumb drag', async ({
    page,
  }) => {
    await page.goto('/?fixture=scroll-area')
    const viewport = page.getByTestId('scroll-viewport')
    const thumb = page.getByTestId('scroll-thumb')
    await expect(thumb).toBeVisible()
    const metrics = await viewport.evaluate((element) => ({
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
    }))
    expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight)
    const viewportBox = await viewport.boundingBox()
    if (!viewportBox) throw new Error('ScrollArea viewport was not measurable')
    await page.mouse.move(
      viewportBox.x + viewportBox.width / 2,
      viewportBox.y + viewportBox.height / 2,
    )
    await page.mouse.wheel(0, 200)
    await expect
      .poll(() => viewport.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0)

    const thumbBox = await thumb.boundingBox()
    if (!thumbBox) throw new Error('ScrollArea thumb was not measurable')
    await page.mouse.move(
      thumbBox.x + thumbBox.width / 2,
      thumbBox.y + thumbBox.height / 2,
    )
    await page.mouse.down()
    await page.mouse.move(
      thumbBox.x + thumbBox.width / 2,
      viewportBox.y + viewportBox.height - 4,
      { steps: 4 },
    )
    await page.mouse.up()
    await expect
      .poll(() => viewport.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(200)
  })

  test('Toast renders, pauses while hovered and closes from its action', async ({
    page,
  }) => {
    await page.goto('/?fixture=toast')
    const item = page.getByTestId('toast-item')
    const region = page.getByTestId('toast-viewport')
    await expect(region).toHaveCount(1)
    await page.getByTestId('toast-add').click()
    await expect(item).toBeVisible()
    await expect(item).toContainText('Saved')
    await expect(item).toContainText('Changes stored')
    await page.getByTestId('toast-close').click()
    await expect(item).toHaveCount(0)

    await page.getByTestId('toast-add-timed').click()
    await expect(item).toHaveCount(1)
    await item.hover()
    await page.waitForTimeout(700)
    await expect(item).toHaveCount(1)
    await page.mouse.move(5, 5)
    await expect(item).toHaveCount(0, { timeout: 2_500 })
  })

  test('DropdownMenu opens from the trigger, skips disabled items and restores focus', async ({
    page,
  }) => {
    await page.goto('/?fixture=dropdown-menu')
    const trigger = page.getByTestId('menu-trigger')
    const content = page.getByTestId('menu-content')
    await trigger.click()
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('data-side', 'bottom')
    await expect(content).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByTestId('menu-first')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByTestId('menu-second')).toBeFocused()
    await expect(page.getByTestId('menu-disabled')).not.toBeFocused()
    await page.keyboard.press('Enter')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('ContextMenu opens on right click and closes on Escape', async ({
    page,
  }) => {
    await page.goto('/?fixture=context-menu')
    const area = page.getByTestId('context-area')
    const content = page.getByTestId('context-content')
    await area.click({ button: 'right' })
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('role', 'menu')
    await expect(content).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByTestId('context-first')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
  })

  test('Menubar roves between triggers and opens menus with the keyboard', async ({
    page,
  }) => {
    await page.goto('/?fixture=menubar')
    const file = page.getByTestId('menubar-file')
    const edit = page.getByTestId('menubar-edit')
    await file.focus()
    await page.keyboard.press('ArrowRight')
    await expect(edit).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(file).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('menubar-file-content')).toBeVisible()
    await expect(page.getByTestId('menubar-new')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.locator('[role="menu"]')).toHaveCount(0)
  })

  test('PinInput accepts typed digits, moves focus and handles Backspace', async ({
    page,
  }) => {
    await page.goto('/?fixture=pin-input')
    const pin0 = page.getByTestId('pin-0')
    const pin1 = page.getByTestId('pin-1')
    const pin2 = page.getByTestId('pin-2')
    const pin3 = page.getByTestId('pin-3')
    await pin0.click()
    await page.keyboard.type('1234')
    await expect(pin0).toHaveValue('1')
    await expect(pin1).toHaveValue('2')
    await expect(pin2).toHaveValue('3')
    await expect(pin3).toHaveValue('4')
    await expect(page.locator('input[name="pin"]')).toHaveValue('1234')
    await pin3.focus()
    await page.keyboard.press('Backspace')
    await expect(pin3).toHaveValue('')
    await page.keyboard.press('ArrowLeft')
    await expect(pin2).toBeFocused()
  })

  test('Field and Form validate and focus the first invalid control, then submit values', async ({
    page,
  }) => {
    await page.goto('/?fixture=form-field')
    const control = page.getByTestId('field-control')
    await page.getByTestId('form-submit').click()
    await expect(control).toBeFocused()
    await expect(page.getByTestId('field-error')).toHaveText(
      'Email is required',
    )
    const controlId = await control.getAttribute('id')
    expect(controlId).toBeTruthy()
    await expect(page.getByTestId('field-label')).toHaveAttribute(
      'for',
      controlId ?? '',
    )
    await control.fill('jane@example.com')
    await page.getByTestId('form-submit').click()
    await expect(page.getByTestId('form-result')).toContainText(
      'jane@example.com',
    )
  })
})

test.describe('Body scroll lock in a real browser', () => {
  test('reserves the scrollbar gutter so the viewport width stays stable', async ({
    page,
  }) => {
    await page.goto('/?fixture=dialog')
    // Headless Chrome uses overlay scrollbars, so emulate a classic scrollbar
    // whose width stays reserved while the lock is held.
    await page.evaluate(() => {
      Object.defineProperty(document.documentElement, 'clientWidth', {
        configurable: true,
        get: () => window.innerWidth - 15,
      })
    })
    const trigger = page.getByTestId('trigger')
    await trigger.click()
    await expect(page.getByTestId('content')).toBeVisible()
    await expect
      .poll(() => page.evaluate(() => document.body.style.paddingRight))
      .toBe('')
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.style.getPropertyValue('scrollbar-gutter'),
        ),
      )
      .toBe('stable')
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.style.getPropertyValue('--scrollbar-width'),
        ),
      )
      .toBe('15px')
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('hidden')

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('content')).toHaveCount(0)
    await expect
      .poll(() => page.evaluate(() => document.body.style.paddingRight))
      .toBe('')
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.style.getPropertyValue('scrollbar-gutter'),
        ),
      )
      .toBe('')
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.style.getPropertyValue('--scrollbar-width'),
        ),
      )
      .toBe('')
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('')
  })

  test('falls back to body padding when the browser reclaims the scrollbar width', async ({
    page,
  }) => {
    await page.goto('/?fixture=dialog')
    await page.evaluate(() => {
      Object.defineProperty(document.documentElement, 'clientWidth', {
        configurable: true,
        get: () =>
          document.body.style.overflow === 'hidden'
            ? window.innerWidth
            : window.innerWidth - 15,
      })
      Object.defineProperty(document.body, 'clientWidth', {
        configurable: true,
        get: () =>
          document.body.style.overflow === 'hidden'
            ? window.innerWidth
            : window.innerWidth - 15,
      })
    })
    const trigger = page.getByTestId('trigger')
    await trigger.click()
    await expect(page.getByTestId('content')).toBeVisible()
    await expect
      .poll(() => page.evaluate(() => document.body.style.paddingRight))
      .toBe('15px')
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.style.getPropertyValue('scrollbar-gutter'),
        ),
      )
      .toBe('')
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.style.getPropertyValue('--scrollbar-width'),
        ),
      )
      .toBe('15px')

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('content')).toHaveCount(0)
    await expect
      .poll(() => page.evaluate(() => document.body.style.paddingRight))
      .toBe('')
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.style.getPropertyValue('--scrollbar-width'),
        ),
      )
      .toBe('')
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('')
  })
})
