# Falcon MC — Premium Website

A responsive multi-page Minecraft Lifesteal SMP website using the original Falcon MC logo supplied by the owner.

## Pages
- `index.html` — home
- `lifesteal.html` — Lifesteal mode
- `join.html` — Java and Bedrock joining guide
- `leaderboard.html` — leaderboard placeholder
- `rules.html` — starter server rules
- `staff.html` — founders

## Before public launch
Edit `js/config.js`:
- `javaPort`: set the actual Java port if the host uses a custom port.
- `bedrockPort`: set the Geyser/Floodgate UDP port from Softhost.
- `discordInvite`: add an invite after Discord is created.

Bedrock cross-play must be configured on the Minecraft server before advertising it as available. The website does not guess ports. The live status widget checks Java status using mcstatus.io and may show unavailable if the external service cannot be reached.

## Publish on GitHub Pages
1. Keep a backup of the current repository before replacing files.
2. Upload the contents of this folder into the repository root (not the ZIP itself).
3. Preserve the `assets`, `css`, and `js` folders.
4. Commit the changes to `main`.
5. In Settings → Pages, choose Deploy from a branch → `main` → `/(root)`.

Expected URL: https://falconmc02.github.io/falcon-mc/

## Google Search
After GitHub Pages is live, verify the site in Google Search Console and submit its sitemap. Search indexing may take time and is not guaranteed.


## Visual upgrade
The homepage now uses `assets/hero-warrior.webp`, a dedicated cinematic Minecraft warrior/castle artwork. Upload this asset with the rest of the `assets` folder.


## V5 — Nether Inferno theme
A new orange, lava and crimson visual theme is loaded through `css/nether-inferno.css` on every page. Existing navigation, server pages, JavaScript and assets are retained. Upload the full folder structure to GitHub Pages.


## Staff page update
The Staff page now has separate Founder/Owner, Admin Team, and Moderator Team sections. Admin and Moderator cards are marked as open placeholders until real staff names are provided.


## V7 homepage refinement
Replaced the old hero image (which contained stray baked-in lettering) with clean Nether fortress artwork. Refined desktop and mobile hero spacing so the headline and artwork no longer overlap.


## V8 — Full-screen Nether background
The homepage now uses the supplied Nether castle artwork as a full-bleed background across the hero instead of a separate right-side image panel. Dark gradients preserve text readability on desktop and mobile.


## News & Updates page
Added `news.html` and linked it from site navigation and the homepage. Starter cards are clearly marked Upcoming/Coming Soon and do not claim unconfirmed event dates or changes. Update the copy when official announcements are ready.


## Cart and payment setup (owner action required)
- The product pages now have Add to Cart buttons and a shared cart saved in the visitor's browser.
- `js/config.js` contains intentionally blank `upiId`, `paymentQrImage`, and `orderFormEndpoint` settings. Fill these only when ready.
- `paymentQrImage` should be a path such as `assets/falcon-upi-qr.png` after adding your QR image to the assets folder.
- GitHub Pages is static hosting and cannot securely email orders by itself. Set up a trusted form endpoint/service that accepts JSON and sends notifications to the owners, then put its endpoint URL in `orderFormEndpoint`. Until that is configured, the checkout clearly tells players that orders cannot be sent.
- Verify every UPI transaction in the receiving bank/UPI app before manually delivering ranks, keys or coins. Never ask players for UPI PINs or OTPs.


## V17 update
- Added a centered confirmation popup whenever a product is added to the cart.
- Popup shows the product, price, current cart total and item count, with Continue Shopping and View Cart actions.


## Order email setup (V18)
- Checkout order submissions use FormSubmit AJAX and send order details to `falconmc02@gmail.com`.
- On the first real checkout submission, FormSubmit sends an activation email to the owner inbox. Open that email and click its activation link before expecting order emails. Check Spam/Promotions if it is not in the inbox.
- The order email contains customer name, email, phone, Minecraft username, transaction reference, item names, quantities, prices, total, and a pending-manual-verification status.
- UPI ID and QR image remain blank in `js/config.js`; add them only after confirming the official payment details.
- Never deliver an item based only on the submitted transaction ID. Verify the payment in the receiving UPI/bank app first. Never ask players for UPI PINs or OTPs.
