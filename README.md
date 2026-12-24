# Pocket Paws

An original, ad-free cat character maker. Cat creation and storage run in your browser; no account or image uploads are needed.

## Run locally

From this directory, run `python3 -m http.server 8000`, then open <http://localhost:8000>. A modern browser is required.

## Build and deploy

The site is static and needs no package installation or server-side code. With Node.js 18 or newer, run `node scripts/build.mjs` to copy the public site files into `dist/`. The build refuses to overwrite unexpected files in that directory; move them elsewhere before retrying. To preview the build, run `python3 -m http.server 8000 --directory dist` and visit <http://localhost:8000/>.

- **GitHub Pages:** In the repository's **Settings → Pages**, choose **GitHub Actions** as the build and deployment source. After these files are committed, a push to `main` runs the included workflow, or you can run it manually from the Actions tab. The workflow tests, builds, and publishes `dist/`. GitHub Pages availability depends on the repository's visibility and plan.
- **Vercel:** Sign in to Vercel, import `PortableSheep/pocket-paws`, and select the repository root. The first deployment of a new Vercel project is always a production deployment; it does not change GitHub Pages. Subsequent deployments of non-production branches can be previews. The included `vercel.json` selects the Other framework preset, runs `node scripts/build.mjs`, and serves `dist/`. Enable Web Analytics in the project dashboard and deploy again. Keep **Enable access to System Environment Variables** enabled so builds can detect their Vercel hosts. No secrets are needed.
- **Other static hosts:** Run the build and upload the contents of `dist/` to the host's public directory. Relative asset paths work at a domain root or a project subdirectory.

Browser saves are scoped to the site's origin: saves on a GitHub Pages domain, a Vercel domain, and localhost are separate. Native image sharing depends on browser support and a secure context such as HTTPS.

## Vercel Web Analytics

After enabling Web Analytics and redeploying, check the deployed browser's network requests and Vercel dashboard to confirm pageviews arrive; select the Preview environment in the dashboard when checking a preview. The integration is enabled only for Vercel production and preview builds, on their generated deployment hostname and their selected production or branch hostname. GitHub Pages builds and localhost do not load analytics. Additional custom-domain aliases are not automatically included. The build warns and leaves analytics disabled if Vercel's host variables are unavailable. To disable it, disable Web Analytics in Vercel.

The app records pageviews only, not saves, downloads, shares, shuffles, or other custom events. It normalizes analytics page URLs to the site origin so paths, query strings, and fragments are not sent as the URL. Vercel may also receive referrers and request metadata; see [Vercel's privacy documentation](https://vercel.com/docs/analytics/privacy-policy). Review the [privacy notice](privacy.html) and applicable consent requirements before enabling analytics.

Vercel's [analytics pricing](https://vercel.com/docs/analytics/limits-and-pricing) lists Hobby at 50,000 events per month and a one-month reporting window; collection pauses after a grace period if the limit is exceeded.

Keep the existing GitHub Pages site online until the Vercel deployment and analytics are verified. The currently deployed Pages version may still use the previously configured Plausible integration; this source removes it for subsequent builds. Browser saves do not transfer between origins.

## Make a cat

Scroll through the categories and choose an item and color. Each color picker includes the same expanded palette alongside its original colors. Mix fur, ears, markings, hair, expressions, eyewear, horns, hats, headbands, earmuffs, paws, held items, wings, tails, effects, companions, and more. Use **Other ear** and **Other eye** to choose different styles on each side, and **Two-tone** under **Eye colors** for a different right-eye color; iris colors show with open-eye styles. Optional parts have a **None** choice and can be combined across categories.

For adjustable parts, use the sliders to change position, size, or rotation; **Reset part** resets just those adjustments. **Shuffle look** changes items and colors while keeping adjustments; **Shuffle all** also randomizes adjustments. **Reset all** restores the starting cat.

**Download PNG** exports a 1200 × 1200 image. A share button is available when the browser supports sharing image files. **Save cat** stores a named copy that can be loaded, renamed, or deleted from **Your saved cats**. The current draft is saved automatically. Saves are local to the current browser and device, and may be removed when browser data is cleared. If browser storage is unavailable or contains invalid data, the app warns you and keeps the editor usable without overwriting existing data.

Earlier Little Persona human-character saves are left untouched in browser storage but are not compatible with or displayed in the cat maker.
Existing Pocket Paws cat saves remain available when the new categories are added.

This is a single original cat maker, not a platform for uploading or publishing character packs.

## Tests

Run `node --test` with Node.js 18 or newer. The responsive browser check runs when Chrome or Chromium is installed; set `CHROME_BIN` if it is not in a standard location.
