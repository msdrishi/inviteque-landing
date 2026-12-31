// Phone problems of the Chapel editor that must not come back.
import { classicInvite, expect, login, open, test } from './fixtures.js'
import { addLayer, createDocument, setContent, setTextStyle } from '../src/v2/core/document.js'
import { CHAPEL_OF_GRACE } from '../src/v2/templates/chapel-of-grace/pack.js'

const LONG = 'Venkatanarasimharajuvaripeta'
const WIDTHS = [320, 360, 390, 430, 768]

const text = (page, words) => page.locator('[data-v2-section-id] .v2-editable').getByText(words, { exact: true }).or(page.locator('[data-v2-section-id] .v2-editable').filter({ hasText: new RegExp(`^${words}$`) })).first()
const draft = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('inviteque_v2_draft_chapel-of-grace')))
const heroStyles = async (page) => (await draft(page))?.sections.find((s) => s.type === 'hero').styles || {}

async function openEditor(page, width, height = 780) {
  if (width) await page.setViewportSize({ width, height })
  await login(page)
  await open(page, '/builder/chapel-of-grace')
  await expect(text(page, 'Grace')).toBeVisible()
  await text(page, 'Grace').scrollIntoViewIfNeeded() // the opening comes first and fills the screen
}

/** A real finger, so the browser itself decides whether to scroll. */
async function finger(page) {
  const cdp = await page.context().newCDPSession(page)
  const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  return {
    down: (x, y) => send('touchStart', [{ x, y }]),
    async move(x0, y0, x1, y1, steps = 8) {
      for (let i = 1; i <= steps; i++) {
        await send('touchMove', [{ x: x0 + ((x1 - x0) * i) / steps, y: y0 + ((y1 - y0) * i) / steps }])
        await page.waitForTimeout(16)
      }
    },
    up: () => send('touchEnd', []),
    cancel: () => send('touchCancel', []),
  }
}
const middle = async (locator) => {
  const b = await locator.boundingBox()
  return [b.x + b.width / 2, b.y + b.height / 2]
}
const scrollTop = (page) => page.evaluate(() => document.querySelector('.v2-scroller').scrollTop)

test('swiping on a selected text scrolls and does not move it', async ({ page }) => {
  await openEditor(page)
  const name = text(page, 'Grace')
  await name.tap()
  await expect(name).toHaveClass(/is-selected/)
  const before = await scrollTop(page)
  const [x, y] = await middle(name)
  const f = await finger(page)
  await f.down(x, y)
  await f.move(x, y, x, y - 120)
  await f.up()
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(before + 50)
  await page.waitForTimeout(700) // longer than the autosave delay
  expect((await heroStyles(page)).name1).toBeUndefined()
})

test('swiping over a text that is not selected does not select it', async ({ page }) => {
  await openEditor(page)
  const before = await scrollTop(page)
  const [x, y] = await middle(text(page, 'Grace'))
  const f = await finger(page)
  await f.down(x, y)
  await f.move(x, y, x, y - 120)
  await f.up()
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(before + 50)
  await expect(page.locator('.v2-editable.is-selected')).toHaveCount(0)
})

test('the handle moves a text, the edge stops it, and Position puts it back', async ({ page }) => {
  await openEditor(page)
  const name = text(page, 'Grace')
  await name.tap()
  const [x, y] = await middle(page.locator('.v2-move'))
  const f = await finger(page)
  await f.down(x, y)
  await f.move(x, y, x + 20, y + 30)
  await f.up()
  await expect.poll(async () => (await heroStyles(page)).name1?.dy).toBeGreaterThan(20)

  const [x2, y2] = await middle(page.locator('.v2-move'))
  await f.down(x2, y2)
  await f.move(x2, y2, 2, y2)
  await f.up()
  await expect.poll(async () => (await heroStyles(page)).name1?.dx).toBeLessThan(-60)
  const words = await name.evaluate((el) => {
    const r = document.createRange()
    r.selectNodeContents(el.firstChild)
    return r.getBoundingClientRect().left
  })
  expect(words).toBeGreaterThanOrEqual(0)

  await page.getByRole('button', { name: 'Position' }).tap()
  await expect.poll(async () => (await heroStyles(page)).name1?.dy).toBeUndefined()
})

test('an interrupted move puts the text back', async ({ page }) => {
  await openEditor(page)
  const name = text(page, 'Grace')
  await name.tap()
  const at = await name.boundingBox()
  const [x, y] = await middle(page.locator('.v2-move'))
  const f = await finger(page)
  await f.down(x, y)
  await f.move(x, y, x, y + 60)
  await expect(name).toHaveClass(/is-dragging/)
  await f.cancel()
  await expect(name).not.toHaveClass(/is-dragging/)
  expect((await name.boundingBox()).y).toBeCloseTo(at.y, 0)
})

test('the mouse still drags a text directly @desktop', async ({ page }) => {
  await openEditor(page)
  const [x, y] = await middle(text(page, 'Grace'))
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 10, y + 30, { steps: 6 })
  await page.mouse.up()
  await expect.poll(async () => (await heroStyles(page)).name1?.dy).toBeGreaterThan(20)
})

test('a text on top of another one gives a warning', async ({ page }) => {
  await openEditor(page)
  const name = text(page, 'Grace')
  await name.tap()
  const warning = page.getByText('This text is on top of another text')
  await expect(warning).toHaveCount(0)
  const [x, y] = await middle(page.locator('.v2-move'))
  const gap = (await middle(text(page, 'Nathan')))[1] - (await middle(name))[1]
  const f = await finger(page)
  await f.down(x, y)
  await f.move(x, y, x, y + gap)
  await f.up()
  await expect(warning).toBeVisible()
})

test('tapping a selected text again types into it', async ({ page }) => {
  await openEditor(page)
  await text(page, 'Grace').tap()
  await text(page, 'Grace').tap()
  await page.keyboard.press('Control+A')
  await page.keyboard.type('Elizabeth')
  await page.keyboard.press('Enter')
  await expect(text(page, 'Elizabeth')).toBeVisible()
})

/** Texts whose words are cut off by, or stick out of, their own box. */
const overflowing = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('[data-v2-section-id] .v2-text, [data-v2-section-id] .v2-editable')]
      .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
      .map((el) => el.textContent),
  )

const longDocument = () => {
  let doc = createDocument(CHAPEL_OF_GRACE)
  const id = (type) => doc.sections.find((s) => s.type === type).id
  doc = setContent(doc, id('hero'), 'name1', LONG)
  doc = setContent(doc, id('story'), 'items.0.heading', 'Thiruvananthapuram Engagement')
  doc = setTextStyle(doc, id('schedule'), 'events.1.name', { scale: 2.5 })
  return addLayer(doc, id('welcome'), { text: 'A free text' }).doc
}
const saved = (doc) => ({ ...classicInvite('chapel-of-grace', 'CHAPEL'), invitationData: { engine: 'v2', v2Document: doc } })

test('long names stay inside the page on every phone width', async ({ page, api }) => {
  api.invites.CHAPEL = saved(longDocument())
  await login(page)
  await page.setViewportSize({ width: 390, height: 780 })
  await open(page, '/builder/chapel-of-grace?code=CHAPEL')
  await expect(text(page, LONG)).toBeVisible()
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 780 })
    await page.waitForTimeout(150)
    expect(await overflowing(page), `${width}px`).toEqual([])
  }
  // Names stay between the flowers painted on both sides
  expect(await text(page, LONG).evaluate((el) => el.offsetWidth)).toBeLessThanOrEqual(226)
  // The guest sees the same size as the editor
  const size = await text(page, LONG).evaluate((el) => getComputedStyle(el).fontSize)
  await page.setViewportSize({ width: 390, height: 780 })
  await open(page, '/templates/chapel-of-grace/CHAPEL')
  const live = page.locator('.v2-column').getByText(LONG).first()
  await expect(live).toBeAttached()
  expect(await live.evaluate((el) => getComputedStyle(el).fontSize)).toBe(size)
})

test('an invite published before text fitting keeps its sizes', async ({ page, api }) => {
  const doc = longDocument()
  delete doc.fit
  api.invites.CHAPEL = saved(doc)
  await open(page, '/templates/chapel-of-grace/CHAPEL')
  const name = page.locator('.v2-column').getByText(LONG).first()
  await expect(name).toBeAttached()
  expect(await name.evaluate((el) => [el.style.fontSize, el.style.overflowWrap])).toEqual(['34px', ''])
})

for (const width of WIDTHS) {
  test(`editor controls fit and never cover the invite at ${width}px`, async ({ page }) => {
    await openEditor(page, width)
    const box = (selector) => page.locator(selector).first().boundingBox()
    const check = async (bar) => {
      const canvas = await box('[data-canvas]')
      const tools = await box(bar)
      const header = await box('header')
      expect(canvas.y).toBeGreaterThanOrEqual(header.y + header.height - 1)
      expect(canvas.y + canvas.height).toBeLessThanOrEqual(tools.y + 1)
      expect(tools.y + tools.height).toBeLessThanOrEqual(781)
      expect(tools.height).toBeLessThanOrEqual(60)
    }
    await check('nav')
    await text(page, 'Grace').tap()
    await expect(page.getByRole('toolbar', { name: 'Text tools' })).toBeVisible()
    await check('[role=toolbar]')

    // Nothing in the header wraps, overlaps or runs off the screen
    const parts = await page.locator('header').first().evaluate((h) => {
      const r = [...h.querySelectorAll('a, button, li')].map((e) => e.getBoundingClientRect()).filter((b) => b.width)
      return r.map((b) => ({ left: b.left, right: b.right, height: b.height })).sort((a, b) => a.left - b.left)
    })
    parts.forEach((p, i) => {
      expect(p.right).toBeLessThanOrEqual(width)
      expect(p.height).toBeLessThanOrEqual(44)
      if (i) expect(p.left).toBeGreaterThanOrEqual(parts[i - 1].right - 1)
    })
    const column = await box('.v2-column')
    expect(column.width).toBeLessThanOrEqual(481)
  })
}

test('sections can be reordered with a tap', async ({ page }) => {
  await openEditor(page, 360)
  await page.locator('nav').getByRole('button').first().tap()
  const order = async () => (await draft(page))?.sections.map((s) => s.type).slice(2, 4)
  await page.getByRole('button', { name: 'Move Photo Cards up' }).tap()
  await expect.poll(order).toEqual(['photos', 'story'])
})
