# Falcon MC V29 — SEO update

## Included
- Unique page titles and descriptions for public pages.
- Canonical URLs and Open Graph/Twitter metadata.
- Homepage brand-focused title, description, visible Falcon MC phrase and Organization/WebSite structured data.
- Updated sitemap.xml listing public pages only (not private admin or cart).
- robots.txt allows public crawling and excludes admin/cart from crawling.
- Existing site design, shop, cart, Phase 2 pages, and configuration retained.

## Publish
Upload the contents of this ZIP to the root of the existing `falcon-mc` GitHub repository, replacing files when prompted. Do not upload the containing folder itself.

Then check these URLs:
- https://falconmc02.github.io/falcon-mc/
- https://falconmc02.github.io/falcon-mc/robots.txt
- https://falconmc02.github.io/falcon-mc/sitemap.xml

In Search Console, submit `sitemap.xml` once. URL Inspection can request indexing for the homepage. Google controls ranking and indexing; these changes improve clarity but cannot guarantee a first-place result for the exact search `Falcon MC`. Allow time for recrawling.

## Notes
- Admin and cart pages carry `noindex, nofollow`; they are not in the sitemap.
- Keep the existing Search Console verification meta tag in index.html.
- No Google/Firebase login has been added.
