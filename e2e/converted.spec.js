// The classic templates that also have a live editor version: the switches in the admin page decide
// what NEW customers get, bought invites always keep the version they were bought with.
import { classicInvite, expect, login, open, test } from './fixtures.js'
import { createDocument, findSection, inviteNames, setContent } from '../src/v2/core/document.js'
import { V2_MANIFEST } from '../src/v2/manifest.js'
import { getPack } from '../src/v2/templates/registry.js'

const IDS = Object.keys(V2_MANIFEST).filter((id) => !V2_MANIFEST[id].v2Only)
const on = (id) => ({ 'v2.enabled': true, [`v2.template.${id}`]: true })

/** An invite bought with the new editor. */
const newInvite = (id) => {
  const blank = createDocument(getPack(id))
  const doc = setContent(blank, findSection(blank, 'hero').id, 'name1', 'Zubin')
  return { ...classicInvite(id, 'NEW234'), invitationData: { engine: 'v2', v2Document: doc } }
}

test('all eleven classic templates have a live editor version', () => {
  expect(IDS).toHaveLength(11)
})

for (const id of IDS) {
  const pack = getPack(id)

  test(`${id}: switched on, the live editor opens and keeps changes @desktop`, async ({ page, api }) => {
    api.flags = on(id)
    await login(page)
    await open(page, `/builder/${id}`)
    const hero = page.locator('[data-v2-section-id]').filter({ hasText: pack.defaults.hero.tagline?.slice(0, 12) || pack.defaults.hero.name2 }).first()
    await expect(hero).toBeVisible()
    const shown = createDocument(pack).sections.filter((x) => !x.hidden).length
    expect(await page.locator('[data-v2-section-id]').count()).toBeGreaterThanOrEqual(shown)
    await page.locator('[data-v2-section-id]').getByText(pack.defaults.hero.name1, { exact: true }).first().dblclick()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.type('Zubin')
    await page.keyboard.press('Enter')
    await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), `inviteque_v2_draft_${id}`)).toContain('Zubin')
  })

  test(`${id}: switched off, the form opens as before`, async ({ page, api }) => {
    api.flags = { 'v2.enabled': true, [`v2.template.${id}`]: false }
    await login(page)
    await open(page, `/builder/${id}`)
    await expect(page.locator('input:visible').first()).toBeVisible()
    await expect(page.locator('[data-v2-section-id]')).toHaveCount(0)
  })

  test(`${id}: an invite bought with the new editor still opens after switching back`, async ({ page, api }) => {
    api.flags = { 'v2.enabled': false }
    const invite = (api.invites.NEW234 = newInvite(id))
    await open(page, `/templates/${id}/NEW234`)
    await expect(page.locator('[data-v2-section="hero"]')).toBeAttached()
    const opener = page.locator('.v2-film-opener, .v2-opener').first()
    if (!pack.optionalOpener) {
      await expect(opener).toBeVisible()
      await opener.click()
    }
    await expect(opener).toHaveCount(0)
    await expect(page.locator('[data-v2-section="hero"]')).toContainText('Zubin')
    await expect(page).toHaveTitle(new RegExp(`^${inviteNames(findSection(invite.invitationData.v2Document, 'hero').content, pack)} · `))
  })
}
