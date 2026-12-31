// Whatever happens to the browser while the customer pays, the website must show the true result.
import { expect, login, open, test } from './fixtures.js'
import { createDocument } from '../src/v2/core/document.js'
import { CHAPEL_OF_GRACE } from '../src/v2/templates/chapel-of-grace/pack.js'

const CODE = 'PAY234'
const STATUS = 'GET /api/payments/status'
const ORDER = { enabled: true, orderId: 'order_1', amount: 299900, keyId: 'rzp_test_x', currency: 'INR', expiresInSeconds: 900 }
const status = (over) => () => [200, { state: 'PENDING', checked: true, processing: false, failure: null, templateId: 'chapel-of-grace', code: CODE, amount: 2999, secondsLeft: 800, ...over }]

/** Stands in for Razorpay's script: records its options and lets the test act as the customer. */
const fakeRazorpay = (page) =>
  page.route('https://checkout.razorpay.com/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.__rzp = { opened: 0, closed: 0 };
        window.Razorpay = function (options) { window.__rzp.options = options;
          this.open = () => { window.__rzp.opened++ }; this.on = () => {};
          this.close = () => { window.__rzp.closed++; options.modal.ondismiss() } }`,
    }),
  )

const startedPayment = (page, minutesLeft = 12) =>
  page.addInitScript(
    ([code, order, left]) => {
      if (sessionStorage.getItem('seeded')) return
      sessionStorage.setItem('seeded', '1')
      localStorage.setItem('iq_pending_payment', JSON.stringify({
        code, order, orderRequest: { code, wantsRsvp: true }, expiresAt: Date.now() + left * 60000, savedAt: Date.now(),
        confirmation: { orderId: 'id-1', code, inviteUrl: `https://inviteque.com/templates/chapel-of-grace/${code}`, template: { id: 'chapel-of-grace', name: 'Chapel of Grace' }, amount: 2999, draftData: { groomName: 'Aarav', brideName: 'Meera' } },
      }))
    },
    [CODE, ORDER, minutesLeft],
  )

const PAGE = `/payment-status/${CODE}`
const heading = (page) => page.getByRole('heading', { level: 1 })
const confirmed = async (page) => {
  await page.waitForURL(/\/payment-confirmation/, { waitUntil: 'commit' })
  await expect(heading(page)).toHaveText('Payment Successful!')
  await expect(page.getByRole('textbox')).toHaveValue(new RegExp(`/${CODE}$`))
}

test.beforeEach(async ({ page, api }) => {
  await login(page)
  await fakeRazorpay(page)
  api.replies['GET /api/invites/my'] = () => [200, []]
})

test('phone reloaded the page while GPay was open: waits, then shows success', async ({ page, api }) => {
  await startedPayment(page)
  api.replies[STATUS] = status({ processing: true })
  await open(page, PAGE)
  await expect(heading(page)).toHaveText('Waiting for your payment')
  await expect(page.getByRole('timer')).toContainText(/1[12]:\d\d/)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(heading(page)).toHaveText('Waiting for your payment')
  api.replies[STATUS] = status({ state: 'PAID' })
  await confirmed(page)
  expect(await page.evaluate(() => localStorage.getItem('iq_pending_payment'))).toBeNull()
})

test('Razorpay window came back blank after paying: it is closed and success is shown', async ({ page, api }) => {
  await startedPayment(page)
  api.replies[STATUS] = status()
  api.replies['POST /api/payments/order'] = () => [200, ORDER]
  await open(page, PAGE)
  await page.getByRole('button', { name: 'Continue payment' }).click()
  await expect(heading(page)).toHaveText('Complete your payment')
  api.replies[STATUS] = status({ state: 'PAID' })
  await confirmed(page)
  expect(await page.evaluate(() => window.__rzp.closed)).toBe(1)
})

test('customer closes the window without paying: told so, and can continue', async ({ page, api }) => {
  await startedPayment(page)
  api.replies[STATUS] = status()
  api.replies['POST /api/payments/order'] = () => [200, ORDER]
  await open(page, PAGE)
  await expect(heading(page)).toHaveText('Payment not completed')
  await page.getByRole('button', { name: 'Continue payment' }).click()
  await expect(heading(page)).toHaveText('Complete your payment')
  await page.evaluate(() => window.__rzp.options.modal.ondismiss())
  await expect(heading(page)).toHaveText('Payment not completed')
  expect(new URL(page.url()).pathname).toBe(PAGE)
})

test('failed payment shows the reason and a retry', async ({ page, api }) => {
  await startedPayment(page)
  api.replies[STATUS] = status({ failure: 'Payment was declined by the bank.' })
  await open(page, PAGE)
  await expect(heading(page)).toHaveText('Payment failed')
  await expect(page.getByText('Payment was declined by the bank.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
})

test('time runs out without a payment', async ({ page, api }) => {
  await startedPayment(page, -1)
  api.replies[STATUS] = status()
  await open(page, PAGE)
  await expect(heading(page)).toHaveText('Time is up')
  await expect(page.getByText('please do not pay again')).toBeVisible()
  await expect(page.getByRole('timer')).toHaveCount(0)
})

test('a payment that arrives when trying again is not charged twice', async ({ page, api }) => {
  await startedPayment(page, -1)
  api.replies[STATUS] = status()
  api.replies['POST /api/payments/order'] = () => [200, { enabled: true, free: true, alreadyPaid: true, amount: 0 }]
  await open(page, PAGE)
  await page.getByRole('button', { name: 'Try again' }).click()
  await confirmed(page)
  expect(await page.evaluate(() => window.__rzp?.opened || 0)).toBe(0)
})

test('never says "not paid" when the server or Razorpay cannot be reached', async ({ page, api }) => {
  await startedPayment(page)
  api.replies[STATUS] = () => [500, {}]
  await open(page, PAGE)
  await expect(heading(page)).toHaveText('Trying to reach the payment service')
  api.replies[STATUS] = status({ checked: false })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(heading(page)).toHaveText('Trying to reach the payment service')
  api.replies[STATUS] = status({ state: 'PAID' })
  await confirmed(page)
})

test('home page reminds a customer who came back there after paying', async ({ page, api }) => {
  await startedPayment(page)
  api.replies[STATUS] = status({ state: 'PAID' })
  await open(page, '/')
  await expect(page.getByText('Your payment was successful.')).toBeVisible()
  await page.getByRole('link', { name: 'View invitation' }).click()
  await confirmed(page)
})

/** Saves like the server: a request without a code becomes a new invitation. */
function savingInvites(api) {
  const saves = []
  const save = (body) => {
    saves.push(body.code || null)
    return [200, { ...body, id: 'id-1', code: body.code || CODE, status: 'DRAFT' }]
  }
  api.replies['POST /api/invites'] = save
  api.replies['PUT /api/invites/id-1'] = save
  api.replies['POST /api/payments/order'] = () => [200, ORDER]
  return saves
}

const payAndConfirm = async (page, api, payButton, saves) => {
  await page.getByRole('button', { name: payButton }).click()
  await page.waitForURL(`**${PAGE}`, { waitUntil: 'commit' })
  await expect.poll(() => page.evaluate(() => window.__rzp?.opened)).toBe(1)
  expect(await page.evaluate(() => window.__rzp.options.timeout)).toBeGreaterThan(850)

  // Back to the order and pay again: same invitation, not a second one.
  await page.evaluate(() => window.__rzp.options.modal.ondismiss())
  await page.getByRole('button', { name: 'Back to order' }).click()
  await page.getByRole('button', { name: payButton }).click()
  await expect.poll(() => page.evaluate(() => window.__rzp?.opened)).toBe(2)
  expect(saves).toEqual([null, CODE])

  // Our own check of the payment fails at first; the status check still completes it.
  api.replies['POST /api/payments/verify'] = () => [500, { message: 'down' }]
  api.replies[STATUS] = status({ processing: true })
  await page.evaluate(() => { window.__rzp.options.handler({ razorpay_order_id: 'order_1', razorpay_payment_id: 'pay_1', razorpay_signature: 's' }) })
  await expect(heading(page)).toHaveText('Payment received. Confirming…')
  api.replies[STATUS] = status({ state: 'PAID' })
  await confirmed(page)
}

test('V2 checkout', async ({ page, api }) => {
  const saves = savingInvites(api)
  api.replies[STATUS] = status()
  await page.addInitScript((doc) => localStorage.setItem('inviteque_v2_draft_chapel-of-grace', JSON.stringify(doc)), createDocument(CHAPEL_OF_GRACE))
  await open(page, '/builder/chapel-of-grace/checkout')
  await payAndConfirm(page, api, /^Pay ₹/, saves)
})

test('classic checkout', async ({ page, api }) => {
  const saves = savingInvites(api)
  api.replies[STATUS] = status()
  await open(page, '/payment?templateId=southern-serenade')
  await payAndConfirm(page, api, /^Pay ₹/, saves)
})
