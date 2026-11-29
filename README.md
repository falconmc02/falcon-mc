# Falcon MC Website — Version 2

A multi-page Minecraft Lifesteal SMP website inspired by the supplied dark red Minecraft network reference.

## Pages
- `index.html` — homepage / network landing page
- `lifesteal.html` — Lifesteal mode information
- `join.html` — Java and Bedrock joining instructions
- `leaderboard.html` — leaderboard placeholder
- `rules.html` — starter community rules
- `staff.html` — founders

## Config before launch
Edit `js/config.js`:
- `javaPort`: set the actual Java port if not default 25565.
- `bedrockPort`: set the Geyser Bedrock UDP port after asking Softhost.
- `discordInvite`: add a Discord invite after creating your community.

The current host `in1.softhost.in` is shown as the server address, but the actual port and online status need confirmation. Bedrock requires Geyser/Floodgate on a compatible Java server. A Bedrock port is not guessed.

## Replace logo
Your supplied logo is installed as `assets/falcon-logo.png` and used in the site header and favicon. The homepage hero character remains original placeholder artwork.

## Live status
The homepage checks the Java endpoint using mcstatus.io. If your server uses a custom port, set `javaPort` first. If the external status API is unavailable, it displays STATUS UNAVAILABLE.

## Publish on GitHub Pages
1. Create a public GitHub repository named `falcon-mc`.
2. Upload all files and folders from this ZIP.
3. Open repository Settings → Pages.
4. Select Deploy from a branch → `main` → `/ (root)` → Save.
5. The project URL will be `https://YOURUSERNAME.github.io/falcon-mc/`.

## Google indexing
Once live, add the website URL to Google Search Console and submit a sitemap. Google indexing takes time and is not guaranteed. Add a `sitemap.xml` using the exact published URL once the GitHub username is known.
