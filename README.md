# Falcon MC V28 — Phase 2 foundation

Built from the user's V27 archive. Existing pages, branding, shop, cart, UPI checkout, FormSubmit endpoint, owners, developer and Discord invite are retained. Google/Firebase login remains absent.

## Added
- Player profile lookup page (`player.html`)
- Community events page (`events.html`)
- Vote rewards page (`vote.html`)
- Owner control-center integration guide (`admin.html`)
- Leaderboard API-ready table and new navigation links
- Configurable API fields in `js/config.js` and graceful empty states

## Important: what is and is not live
This is a static GitHub Pages site. It cannot securely provide owner login, order database management, player moderation, server-side vote reward delivery, or live Minecraft stats without a trusted backend and server plugins/APIs. No fake admin password gate, fake player stats, fake events, or fake voting provider has been added. The admin page explains the required secure integration.

To activate Phase 2 data features, deploy a backend/API and configure `statsApiBase`, `profileApiBase`, `eventsApiUrl`, and `voteUrl` in `js/config.js`. Expected leaderboard response: JSON array of objects with `username`, `kills`, `hearts`, `playtime`. Expected profile response: object with `username`, `rank`, `kills`, `deaths`, `hearts`, `playtime`. Events feed: JSON array with `title`, `date`, `description`. Use HTTPS, authentication for private endpoints, rate limiting, input validation, and server-side permissions. Never put secrets in this repository.

## Server prerequisites
- Install/configure a stats plugin that exposes a read-only API for leaderboard/profile data.
- Choose and register a vote-list provider; configure server-side vote reward delivery.
- Provide a secure backend/CMS for admin operations, orders, events and announcements.
- Keep UPI orders pending until owners independently verify payment receipt.

## Publish
Extract the ZIP and upload its root contents to the `falcon-mc` GitHub repository, preserving `assets/`, `css/`, and `js/`. Commit, then test all pages on GitHub Pages.

## Verification
Archive integrity and JavaScript syntax are checked at build time. Live APIs, real admin login, live stats, voting, and mobile browser behavior are not verified because no backend credentials/provider/server plugin details were supplied.
