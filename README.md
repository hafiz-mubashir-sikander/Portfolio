# Hafiz Mubashir Sikander – Portfolio

A static portfolio built with plain HTML, CSS and JavaScript. The published HTML is checked into the repository and can be hosted directly. Node.js regenerates the project and contact markup after a configuration or content edit.

## Structure
- `index.html` – markup, SVG icon sprite, SEO and structured data
- `css/styles.css` – design tokens (spacing, type, radii, colour, light/dark) and components
- `css/animations.css` – reveals, travelling borders, shimmer and reduced motion
- `js/projects.js` – project facts, case-study copy, screenshot metadata, recommendations and contact settings
- `js/main.js` – homepage navigation, carousel, form and other interactions
- `js/theme.js` – shared theme switcher and saved preference
- `scripts/render-projects.cjs` – regenerates homepage content, project pages and the sitemap
- `projects/*/index.html` – public case studies, with content and links present in the HTML
- `assets/profile-photo.webp` – profile photo
- `assets/projects/` – per-project thumbnails, icons and screenshots

## Run locally
Run `python -m http.server 8000` from the repository root and open `localhost:8000`. Use the server to test directory URLs such as `/projects/meteredo/` and to check missing routes.

After editing project data, skills, recommendations or contact settings, run `node scripts/render-projects.cjs` and commit the resulting HTML and sitemap. The homepage ships the generated content and the settings its interactions need. Run `node scripts/render-projects.cjs --check` to detect generated output that is out of date.

## Hosting

Publish the checked-in static site from the repository root. GitHub Pages publishes the `main` branch for this repository. The custom domain is served through Cloudflare. On the custom-domain host, keep directory index serving enabled and use a genuine HTTP 404 for unmatched paths. The root `404.html` is available for hosts that serve custom error pages. Check the custom-domain routes after publishing.

The rule in [hosting/cloudflare-canonical-redirect.json](hosting/cloudflare-canonical-redirect.json) sends HTTP and `www` requests to `https://mubashirsikander.com` with a 301 and preserves the path and query string. Activate it as a Single Redirect for the Cloudflare zone, using the expression and target settings in the file. The rule belongs in the zone’s `http_request_dynamic_redirect` phase alongside any existing rules. Both DNS records must be proxied. The static GitHub Pages build does not activate Cloudflare rules. See [Cloudflare’s Single Redirect documentation](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-api/).

Before publishing, run `node scripts/render-projects.cjs --check` and verify the generated site with `python scripts/verify-production.py --local http://127.0.0.1:8000` while serving the repository on that port. Once the GitHub Pages deployment completes, run `python scripts/verify-production.py`. The read-only script exits nonzero if a check fails. It checks the first response on all three alternate host and scheme combinations, including a deep URL with a query string. Its OAI-SearchBot probe uses the published user agent. Check Cloudflare logs for requests from the crawler's verified IP ranges.

## Things to configure (top of `js/projects.js`)
1. `CONTACT_EMAIL` – public address used by the contact and footer email links. Set up the mailbox or forwarding with your email provider.
   `CONTACT_PHONE` sets the call button. Include the country code.
2. `LINKS.fiverr` – exact public Fiverr URL. Both Fiverr links are omitted until this value is set and the HTML is regenerated.
3. `FORM_ENDPOINT` – optional Formspree URL. The form appears only when this value is set. Configure the recipient in the provider’s dashboard.
4. **Profile photo** – `assets/profile-photo.webp` is a 720×720 square crop. To change it, replace that file with a square image at least 600×600.

## Content notes
- Projects with a `caseStudy` object get a page and appear under Selected projects. Set `unlisted: true` to keep a case study accessible by direct URL, mark it `noindex`, and omit it from the homepage and sitemap.
- **Project images** live in `assets/projects/<id>/`: `icon.png` (transparent corners), `thumb-600/900/1200.webp` (2:1, used with `srcset` so cards stay sharp on every screen) and `shots/` (case-study gallery). They are wired up by the `window.PM` map at the bottom of `js/projects.js`.
- **Add or replace a screenshot:** drop the file in `assets/projects/<id>/shots/` (WebP, at least 2x the on-screen size) and add/edit one `[file, width, height, caption]` row in `PM`.
- **New project:** add it to `ALL_PROJECTS`, add a matching `PM` entry, and export a 2:1 thumbnail (1200×600 plus 900 and 600 wide) and a square icon. Then run the render command above.
- Bricolage Grotesque is self-hosted from `@fontsource-variable/bricolage-grotesque` 5.3.0. The variable Latin WOFF2 and its SIL Open Font License are in `assets/fonts/`.

## SEO and project visibility
- `sitemap.xml` lists the homepage and indexable case studies. `robots.txt` points to it and explicitly allows OAI-SearchBot to crawl public pages and assets. GPTBot follows the existing wildcard policy. Unlisted case studies use `noindex` and can still be opened by URL. Keep access-controlled material off this static host.
- Every public HTML page includes a canonical URL, Open Graph and Twitter Card metadata, and JSON-LD in the document head. The homepage uses the profile preview image and the projects use their own thumbnails.
- After deploying, check the canonical pages, live sitemap and robots policy on `https://mubashirsikander.com`. Verify ownership in Google Search Console and Bing Webmaster Tools with a provider-issued verification method, then submit the sitemap. Use Google’s Rich Results Test for the profile and breadcrumb markup and Schema.org Validator for the full graphs.
- After activating the redirect, verify that the HTTP and `www` variants return 301 and that the canonical HTTPS URL returns 200. Check a case-study URL with a query string as well as the homepage.

## Social preview, structured data and analytics
- **Social card:** `assets/social-preview.jpg` (1200x630) is used for Open Graph and Twitter `summary_large_image`. Replace the file, keeping the name and size, to change it.
- **Structured data and sitemap:** Update the homepage’s `ProfilePage.dateModified` in `index.html` or a case study’s `lastModified` in `js/projects.js` when the corresponding content changes meaningfully. Use an ISO 8601 date or a timestamp with its offset, then regenerate. Project graphs refer to the homepage’s `#person` by ID. `LINKS` supplies the profile’s `sameAs` values.
- **Google Analytics 4 (not installed):** no Measurement ID exists yet, so no tracking script is included. When you have a real ID (`G-XXXXXXXXXX`), paste Google's tag snippet into the `<head>` of `index.html`, just above `<link rel="stylesheet" href="css/styles.css">`. Mention analytics in a privacy note if you serve visitors in regions that require consent.
