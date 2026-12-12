# FALCON MC — Discord Feedback Setup

The feedback page and responsive UI are included in this website. To deliver submissions to Discord, deploy the included `DiscordFeedback.gs` as a Google Apps Script web app. The Discord webhook is stored server-side in Script Properties, not in public website code.

## 1. Create the Discord destination
1. In your Falcon MC Discord server, create a private staff channel such as `#website-feedback` (or choose an existing staff-only channel).
2. Open **Edit Channel → Integrations → Webhooks → New Webhook**.
3. Name it `FALCON MC Feedback`, select the destination channel, and copy its webhook URL. Keep it private; anyone with the URL can post to that channel.

## 2. Deploy the backend
1. Visit https://script.google.com/ and create a new project.
2. Replace the editor contents with the code from `DiscordFeedback.gs` and save.
3. Open **Project Settings → Script Properties → Add script property**.
   - Property: `DISCORD_WEBHOOK_URL`
   - Value: paste the Discord webhook URL.
4. Click **Deploy → New deployment → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone** (required for public website visitors to submit)
5. Deploy, authorize the script, and copy the Web app URL ending in `/exec`.

## 3. Connect the website
Open `js/config.js` and set the `feedbackEndpoint` value to the Web app URL:

```js
feedbackEndpoint: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
```

Commit and push the website files to GitHub Pages. Test the form from a phone and a desktop browser; confirm the embed arrives in the private Discord channel.

## Included changes
- New `feedback.html` page with username, category, 1–5 star rating and message.
- Responsive layout for mobile, tablet and desktop.
- Feedback link added to the navigation on existing pages.
- Discord embed includes player name, category, rating and message.
- Webhook secret stays in Apps Script Script Properties, never in the public website.

## Important
The form is not live-connected until the Apps Script deployment URL is added to `js/config.js` and the updated website is published. Do not paste a Discord webhook URL into `js/config.js` or any public HTML/JavaScript file. If the webhook is ever exposed, regenerate it in Discord.
