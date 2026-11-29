# Falcon MC Website

Responsive static website for Falcon MC, ready for GitHub Pages.

## Included
- Responsive dark red / black design
- Home, About, How to Join, Rules, FAQ sections
- Java server IP copy buttons
- Discord links
- Live Java server status via the public mcsrvstat.us API
- Mobile navigation

## Before publishing
1. Replace `assets/logo.png` with your own Falcon MC logo. Keep the filename `logo.png`.
2. Confirm the Bedrock address and port before publishing Bedrock connection instructions.
3. Confirm the exact Minecraft version with your server host.
4. Edit `js/config.js` if the server address, Discord invite, or player capacity changes.

## Publish using GitHub Pages
1. Create a GitHub repository named `falcon-mc-website`.
2. Upload all files and folders from this project (keep the folder structure).
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your URL will look like:
   `https://YOUR-USERNAME.github.io/falcon-mc-website/`

## Important notes
- GitHub Pages hosts static files. It does not run a private backend or Minecraft plugin.
- Live status depends on the third-party status API and may occasionally fail or be delayed.
- This starter site does not yet have an automatically updated leaderboard, ban list, admin panel, or player accounts. Those need a trusted server plugin/API and a backend/database.
- The provided IP is displayed as a Java address. Bedrock port has not been supplied, so the site does not invent one.
- Falcon MC is described as premium-only based on the owner's supplied details.
