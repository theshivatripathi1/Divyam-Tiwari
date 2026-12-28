import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function visit(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  const response = await page.goto('/', { waitUntil: 'networkidle' })
  expect(response?.headers()['x-robots-tag']).toContain('noindex')
  expect(errors).toEqual([])
  await expect(page.locator('h1')).toHaveText('Divyam Tiwari')
  await page.evaluate(() => document.fonts.ready)
}

test('navigation, cover, chapters and privacy', async ({ page }) => {
  const calls: string[] = []
  page.on('request', (request) => calls.push(request.url()))
  await visit(page)
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/)
  await expect(page.locator('a[href^="tel:"],a[href^="mailto:"],form')).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText(/\+91|placeholder/i)
  await expect(page.locator('main .shot')).toHaveCount(8)
  await expect(page.locator('#hobbies li')).toHaveCount(4)
  for (const i of [8, 1, 2, 3, 4, 5, 6, 7]) {
    await page
      .locator('.hero .thumbnails button')
      .nth(i - 1)
      .click()
    await expect(page.locator('.cover-open img')).toHaveAttribute(
      'src',
      new RegExp('portrait-' + i + '-'),
    )
  }
  await page.locator('.hero .arrows button').last().click()
  await expect(page.locator('.counter span').first()).toHaveText('08')
  await page.locator('.cover-open').click()
  await expect(page.locator('.viewer-label')).toContainText('08 / 08')
  await page.keyboard.press('Escape')
  for (const anchor of ['About', 'Gallery', 'Hobbies', 'Home']) {
    const link = page.locator('.desktop-nav').getByText(anchor, { exact: true })
    await link.click()
    await expect(link).toHaveAttribute('aria-current', 'location')
    await expect(page.locator('#' + anchor.toLowerCase())).toBeFocused()
  }
  await page.locator('.explore').click()
  await expect(page.locator('#gallery')).toBeFocused()
  expect(calls.filter((url) => !url.startsWith('http://localhost:4173/'))).toEqual([])
})

test('eight uncut images, arrow wrap, focus cycle and return', async ({ page }) => {
  await visit(page)
  const buttons = page.locator('.shot button')
  const viewer = page.getByRole('dialog')
  const urls = new Set()
  for (let i = 0; i < 8; i++) {
    const button = buttons.nth(i)
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(viewer).toBeVisible()
    const image = viewer.locator('.stage img')
    await image.evaluate(async (img: HTMLImageElement) => img.decode())
    const info = await image.evaluate((img: HTMLImageElement) => ({
      url: img.src,
      diff: Math.abs(img.clientWidth / img.clientHeight - img.naturalWidth / img.naturalHeight),
      width: img.naturalWidth,
      alt: img.alt,
    }))
    urls.add(info.url)
    expect(info.url).toContain('portrait-' + (i + 1) + '-')
    expect(info.width).toBe(1122)
    expect(info.alt).toContain('Divyam')
    expect(info.diff).toBeLessThan(0.005)
    if (!i) {
      await page.keyboard.press('ArrowLeft')
      await expect(viewer).toContainText('08 / 08')
      await page.keyboard.press('ArrowRight')
      await expect(viewer).toContainText('01 / 08')
      await page.keyboard.press('Shift+Tab')
      await expect(viewer.locator('.thumbnails button').last()).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(viewer.locator('.close')).toBeFocused()
    }
    if (i === 1) await viewer.locator('.stage').click({ position: { x: 12, y: 12 } })
    else if (i === 2) await viewer.locator('.close').click()
    else await page.keyboard.press('Escape')
    await expect(viewer).toHaveCount(0)
    await expect(button).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toEqual('')
  }
  expect(urls.size).toBe(8)
})

test('phone menu, touch swipe and modal controls', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  await visit(page)
  const opener = page.getByRole('button', { name: 'Open menu' })
  await opener.tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toEqual('hidden')
  await page.keyboard.press('Escape')
  await opener.tap()
  await page.getByRole('dialog').getByText('Gallery').tap()
  await expect(page.locator('#gallery')).toBeFocused()
  await page.locator('.shot-1 button').tap()
  const modal = page.locator('.lightbox')
  await expect(modal).toBeVisible()
  const client = await page.context().newCDPSession(page)
  for (const [type, x] of [
    ['touchStart', 310],
    ['touchMove', 210],
    ['touchMove', 55],
    ['touchEnd', 0],
  ] as const) {
    await client.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 350 }] : [] })
  }
  await expect(modal).toContainText('02 / 08')
  await modal.getByRole('button', { name: 'Previous image' }).tap()
  await expect(modal).toContainText('01 / 08')
  for (const button of await modal.locator('button:visible').all()) {
    const size = await button.boundingBox()
    expect(Math.min(size!.width, size!.height)).toBeGreaterThanOrEqual(44)
  }
  await modal.locator('.close').tap()
  await expect(modal).toHaveCount(0)
  await page.close()
})

test('responsive widths, including 200 percent equivalent reflow', async ({ page }) => {
  await visit(page)
  for (const [width, height] of [
    [320, 560],
    [360, 780],
    [390, 844],
    [640, 400],
    [844, 390],
    [768, 1024],
    [920, 700],
    [921, 620],
    [1024, 768],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    const result = await page.evaluate(() => {
      const title = document.querySelector('h1')!.getBoundingClientRect()
      const photo = document.querySelector('.cover-image')!.getBoundingClientRect()
      return {
        width: document.documentElement.scrollWidth,
        titleRight: title.right,
        photoTop: photo.top,
        photoLeft: photo.left,
        titleBottom: title.bottom,
        animations: document.getAnimations().length,
      }
    })
    expect(result.width, 'overflow at ' + width).toBe(width)
    expect(result.titleRight).toBeLessThanOrEqual(width)
    expect(result.photoTop > result.titleBottom || result.photoLeft >= result.titleRight).toBeTruthy()
    expect(result.animations).toBe(0)
  }
})

test('WCAG A and AA automated checks on main and modal', async ({ page }) => {
  await visit(page)
  for (const state of ['cover', 'lightbox', 'menu']) {
    if (state === 'lightbox') await page.locator('.cover-open').click()
    if (state === 'menu') {
      await page.keyboard.press('Escape')
      await page.setViewportSize({ width: 390, height: 844 })
      await page.locator('.menu-toggle').click()
    }
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect
      .soft(
        report.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
        state,
      )
      .toEqual([])
  }
})

test('prerendered content remains without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.locator('.shot img')).toHaveCount(8)
  await expect(page.locator('.no-js-nav')).toBeVisible()
  await page.close()
})

test('photo failure gets a stable alternative', async ({ page }) => {
  await page.route('**/images/portrait-1-*.webp', (route) => route.abort())
  await page.goto('/')
  await expect(page.locator('.cover-image .failed')).toContainText('Frame 01 unavailable')
  await page.locator('.hero .arrows button').last().click()
  await expect(page.locator('.cover-open img')).toBeVisible()
})
