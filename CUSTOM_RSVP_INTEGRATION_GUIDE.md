# RSVP for fully customized invites

For invites built by hand for one couple. The couple gets **no account**: guests reply on the invite, and the couple
opens a private guest list with a 6-digit PIN. Normal template purchases do not use any of this.

## For every new customized invite

### 1. Choose a code
4 to 10 capital letters or numbers, for example `KAJALADI`. Put it in the invite's `data.js` as `code`.

### 2. Add the form to the invite
```jsx
<InviteQRSVP weddingCode={invite.code} events={invite.schedule} theme="pink-blossom" />
```
`events` is the invite's own schedule: `[{ title: 'Haldi', time: '10:30 AM' }, ...]`.

### 3. Add the dashboard page in `src/App.jsx`
Next to the invite's own route:
```jsx
<Route path="/KajalAndAditya" element={<CustomPinkBlossomKajalAndAditya />} />
<Route path="/KajalAndAditya/rsvp" element={<PinRsvpDashboard weddingCode="KAJALADI" coupleName="Kajal & Aditya" />} />
```
The dashboard address is always the invite address plus `/rsvp`.

### 4. Deploy the website

### 5. Create the RSVP in the live admin dashboard
**Admin > Custom RSVP > New custom RSVP.** Use the same code, and the same event names as on the invite (guests' choices
are matched by name). Copy the message shown at the end: the PIN is stored scrambled and can't be shown again.

### 6. Check, then share
Send one test reply, open the dashboard with the PIN, then remove the test reply:
```sql
DELETE FROM rsvps
WHERE guest_name = 'TEST REPLY'
  AND wedding_id = (SELECT id FROM invites WHERE code = 'SHORTCODE');
```
Send the couple their invite link, dashboard link and PIN.

## Later changes
All under **Admin > Custom RSVP**: edit names or events, stop or reopen replies, or set a new PIN (this signs out
everyone who used the old one).

## Good to know
- Replies are saved in the same tables as every other invite.
- The record belongs to the admin account that created it, with an amount of 0, so revenue is not counted twice.
- Five wrong PINs lock the dashboard for 15 minutes. A correct PIN lasts 24 hours on that device.
- Never put a PIN or any password in the website code.
- `register-custom-template.sql` is the old method. Don't use it for new invites: it has no PIN and leaves RSVP switched off.
- Rohit & Manpreet's older dashboard (`CustomRsvpDashboard`) still needs a login.
