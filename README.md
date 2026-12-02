# Falcon MC — V24 consolidated package

V24 is based on the V23 ZIP found in the project Library. It preserves the existing Nether Inferno theme, pages, assets, cart, UPI QR image, Java status lookup, and FormSubmit AJAX integration. Google Login and Firebase remain excluded.

## V23 audit findings
- All 12 expected HTML pages and the existing CSS/JS/assets were present.
- `js/config.js` already points to `https://formsubmit.co/ajax/falconmc02@gmail.com`; the checkout JS sends JSON using FormSubmit's documented AJAX pattern. This confirms the endpoint is configured in code, **not** that the email address has been activated or delivery tested.
- The order payload includes customer name/email/phone, Minecraft username, transaction ID/UTR, item names, quantities, line totals, order total, and `PENDING MANUAL VERIFICATION`.
- Bedrock port is blank and Discord invite is blank, as they should remain until confirmed.
- Leaderboard correctly shows Coming Soon rather than fabricated player statistics.
- Staff page lists Abhishek and Abeer as founders and marks admin/moderator roles open.
- The QR image is present, but its encoded recipient could not be independently decoded in this inspection. Do not assume the UPI ID and QR payee match.
- V23 had inconsistent store landing-page copy (Coming Soon despite product pages having prices), and coin products had generic labels. V24 corrects those display inconsistencies.
- V23 homepage advertised Java + Bedrock as supported despite Bedrock being unverified. V24 labels Bedrock unconfirmed.

## Store products retained
- Ranks: Prime ₹49/month; Premium ₹69/month; VIP ₹99; VIP+ ₹119; Legendary ₹179; Mistic ₹199; Falcon ₹249.
- Keys: Prime Key ₹19; Premium Key ₹49; Legendary Key ₹99; Falcon Key ₹149.
- Coins: 1,000 ₹50; 10,000 ₹450; 50,000 ₹2,000; 100,000 ₹3,500.

## Owner actions before launch
1. **FormSubmit activation:** make one clearly-labelled test submission from the live site. Check `falconmc02@gmail.com` (including Spam/Promotions) for FormSubmit's activation email and click its activation link. Then submit a second test order and confirm it arrives with all fields. No email delivery has been verified by this package build.
2. **UPI QR verification:** scan `assets/falcon-upi-qr.jpg` with a second phone. Confirm the payee name and UPI ID shown by the payment app match the intended receiving account before accepting money. The text UPI ID in config is `9877376839@fam`; the QR recipient has not been verified here.
3. **Bedrock:** ask Softhost whether Geyser/Floodgate is installed and running and obtain the Bedrock UDP port. Only then fill `bedrockPort` in `js/config.js` and change the unconfirmed wording.
4. **Discord:** create the server and add its real invite URL to `discordInvite` in `js/config.js`.
5. **Leaderboard:** connect a real stats plugin/API or maintain real stats; until then keep the Coming Soon message.
6. **Staff:** replace open-role placeholders only when real staff members are appointed.
7. **Minecraft test:** test Java host `in1.softhost.in:25568` from a Java client. Website status is informational and depends on mcstatus.io.
8. **Payment safety:** never collect UPI PIN, OTP or bank passwords. A submitted UTR is not proof of payment. Owners must verify incoming funds in their own UPI/bank app and manually deliver purchases.

## Publish on GitHub Pages (Android)
1. Download and extract this ZIP. The HTML files, `assets`, `css`, and `js` folders are directly at the ZIP root.
2. Open the `falcon-mc` GitHub repository and upload these extracted contents to the repository root, keeping `assets`, `css`, and `js` folders.
3. Commit the changes.
4. Open the live website in a private/incognito tab and test all pages, navigation, cart quantity changes, totals, and checkout.

## Verification limits
JavaScript syntax and local file/link integrity were checked while building V24. This is not a full real-browser/mobile test. No real checkout was submitted, no FormSubmit activation was performed, no payment was made, and no Bedrock/Discord/server-side configuration was changed. GitHub Pages deployment is not changed by generating this ZIP.

## V26 visual update
- Replaced the site logo and favicon with the newly supplied Falcon MC eagle logo.
- Added the supplied Abhishek and Abeer owner profile artworks to the Staff page.
- Preserved all V25 pages, shop, cart, checkout, payment and existing staff roles.


## V27 update
- Added official Discord invite across site navigation and footers: https://discord.gg/CxnbXHZHGv
- Added dedicated Discord community panels on Home and How to Join pages.
- Invite opens in a new tab with safe external-link attributes.
