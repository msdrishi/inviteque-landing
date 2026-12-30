// WhatsApp / social preview for Kajal & Aditya. The date is left out on purpose: guests scratch to reveal it.
export default function handler(req, res) {
  const pageUrl = 'https://inviteque.com/KajalAndAditya'
  const title = 'Kajal & Aditya | Wedding Invitation'
  const description = 'Together with our families, we warmly invite you to our wedding celebration. Tap to open your invitation.'
  const image = 'https://inviteque.com/assets/templates/pinkblossom/kajal-and-aditya/whatsapp-preview.jpg'
  const esc = (s) => s.replace(/&/g, '&amp;')

  res.setHeader('Content-Type', 'text/html; charset=UTF-8')
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate')
  return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${esc(title)}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <script>window.location.replace('/KajalAndAditya?redirected=true')</script>
</head>
<body style="font-family:serif;text-align:center;padding:40px;background:#FDFCFB;color:#8B1848">
<noscript>
  <h2>${esc(title)}</h2>
  <p><a href="/KajalAndAditya?redirected=true" style="color:#C8195E">Open the invitation</a></p>
</noscript>
</body>
</html>`)
}
