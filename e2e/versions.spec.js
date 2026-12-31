// What customers and guests see today must not change while V2 is switched off.
import { classicInvite, expect, login, open, test } from './fixtures.js'
import { createDocument, setContent } from '../src/v2/core/document.js'
import { CHAPEL_OF_GRACE } from '../src/v2/templates/chapel-of-grace/pack.js'

const CLASSIC = [
  'southern-serenade', 'rajasthani-vows', 'royal-heritage', 'pink-blossom', 'aura-of-elegance', 'twilight-serenade',
  'sunflower-fields', 'everlastingvows', 'midnight-waltz', 'royal-heirloom', 'modernhearth',
]
const flagRequests = (api) => api.requests.filter((r) => r.includes('feature-flags'))

for (const id of CLASSIC) {
  test(`bought ${id} invite opens in its classic design`, async ({ page, api }) => {
    api.flags = { 'v2.enabled': true, [`v2.template.${id}`]: true }
    api.invites.ABC234 = classicInvite(id, 'ABC234')
    await open(page, `/templates/${id}/ABC234`)
    await expect(page.locator('#root')).toContainText(/zubin/i)
    if (id !== 'modernhearth') await expect(page.locator('#root')).toContainText(/yamini/i) // housewarming names the host only
    expect(new URL(page.url()).pathname).toBe(`/templates/${id}/ABC234`)
    expect(flagRequests(api)).toEqual([])
  })
}

test('classic builder opens as before while the new editor is off @desktop', async ({ page }) => {
  await login(page)
  await open(page, '/builder/southern-serenade')
  await expect(page.getByText(/groom/i).first()).toBeVisible()
  await expect(page.locator('[data-v2-section-id]')).toHaveCount(0)
})

const chapelInvite = () => {
  const blank = createDocument(CHAPEL_OF_GRACE)
  const hero = blank.sections.find((s) => s.type === 'hero')
  const doc = setContent(setContent(blank, hero.id, 'name1', 'Zubin'), hero.id, 'name2', 'Yamini')
  return { ...classicInvite('chapel-of-grace', 'CHAPEL'), invitationData: { engine: 'v2', v2Document: doc } }
}

test('bought Chapel invite opens even when Chapel is off sale @desktop', async ({ page, api }) => {
  api.flags = { 'v2.enabled': false, 'v2.template.chapel-of-grace': false }
  api.invites.CHAPEL = chapelInvite()
  await open(page, '/templates/chapel-of-grace/CHAPEL')
  await expect(page.locator('#root')).toContainText('Zubin')
  await expect(page).toHaveTitle('Zubin & Yamini · Wedding Invitation')
})

test('bought Chapel invite can be edited when Chapel is off sale', async ({ page, api }) => {
  api.flags = { 'v2.template.chapel-of-grace': false }
  api.invites.CHAPEL = chapelInvite()
  await login(page)
  await open(page, '/builder/chapel-of-grace?code=CHAPEL')
  await expect(page.locator('[data-v2-section-id]').getByText('Zubin').first()).toBeVisible()
})

test('Chapel off sale: no new design can be started', async ({ page, api }) => {
  api.flags = { 'v2.template.chapel-of-grace': false }
  await login(page)
  await open(page, '/builder/chapel-of-grace')
  await expect(page.getByRole('heading', { name: 'Chapel of Grace is not available right now' })).toBeVisible()
})

test('Chapel editor stores a draft only after a change, and restores it @desktop', async ({ page }) => {
  const draft = () => page.evaluate(() => localStorage.getItem('inviteque_v2_draft_chapel-of-grace'))
  await login(page)
  await open(page, '/builder/chapel-of-grace')
  const sections = page.locator('[data-v2-section-id]')
  await expect(sections.first()).toBeVisible()
  await page.waitForTimeout(1200) // autosave runs after 0.5s
  expect(await draft()).toBeNull()

  await sections.getByText('Grace', { exact: true }).first().dblclick()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('Yamini')
  await page.keyboard.press('Enter') // typing is stored once it is finished
  await expect.poll(draft).toContain('Yamini')
  await page.getByRole('button', { name: '↶' }).click()
  await expect.poll(draft).not.toContain('Yamini') // undoing everything is stored too
  await page.getByRole('button', { name: '↷' }).click()
  await expect.poll(draft).toContain('Yamini')
  await page.reload()
  await expect(sections.getByText('Yamini').first()).toBeVisible()
})

test('unknown invite goes to the home page', async ({ page }) => {
  await open(page, '/templates/southern-serenade/NOPE22')
  await expect(page).toHaveURL('/')
})

test('customised invite keeps its own page', async ({ page, api }) => {
  await open(page, '/KajalAndAditya')
  await expect(page.locator('#root')).toContainText(/kajal/i)
  expect(api.requests.filter((r) => r.includes('/api/invites/'))).toEqual([])
})
