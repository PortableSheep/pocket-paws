# Pocket Paws

An original, ad-free cat character maker. Cat creation and storage run in your browser; no account or image uploads are needed. The hosted site uses Plausible for privacy-conscious analytics.

## Run locally

From this directory, run `python3 -m http.server 8000`, then open <http://localhost:8000>. A modern browser is required.

## Build and deploy

The site is static and needs no package installation or server-side code. With Node.js 18 or newer, run `node scripts/build.mjs` to copy the public site files into `dist/`. The build refuses to overwrite unexpected files in that directory; move them elsewhere before retrying. To preview the build, run `python3 -m http.server 8000 --directory dist` and visit <http://localhost:8000/>.

- **GitHub Pages:** In the repository's **Settings → Pages**, choose **GitHub Actions** as the build and deployment source. After these files are committed, a push to `main` runs the included workflow, or you can run it manually from the Actions tab. The workflow tests, builds, and publishes `dist/`. GitHub Pages availability depends on the repository's visibility and plan.
- **Vercel:** Import the repository in Vercel with the repository root as the project root. The included `vercel.json` selects the Other framework preset, runs `node scripts/build.mjs`, and serves `dist/`. Deploy through Vercel's normal Git integration; no environment variables or secrets are needed.
- **Other static hosts:** Run the build and upload the contents of `dist/` to the host's public directory. Relative asset paths work at a domain root or a project subdirectory.

Browser saves are scoped to the site's origin: saves on a GitHub Pages domain, a Vercel domain, and localhost are separate. Native image sharing depends on browser support and a secure context such as HTTPS.

## Plausible analytics

The hosted site is configured with a Plausible script ID; local previews never contact Plausible. To set up or change the configuration:

1. Create a Plausible account and add `portablesheep.github.io` as the site domain (hostname only, not `/pocket-paws/`). In **Site settings → General → Tracking → Site installation**, find the site-specific script URL, such as `https://plausible.io/js/pa-EXAMPLE.js`. Copy only the actual `pa-...` identifier, without `.js`.
2. Set that identifier in the `plausible-script-id` meta tag in `index.html`, then build and deploy. This public identifier is not an API key or secret. The integration loads only on `https://portablesheep.github.io/pocket-paws/` or its `index.html`, so other paths and hosts are excluded. If the site moves, update the origin/path guard in `analytics.js` and the Plausible site settings.
3. In Plausible's **Goals** settings, add custom event goals named `save_cat`, `download_png`, `share_cat`, and `shuffle_all`. These count successful local saves, initiated PNG downloads, completed browser share calls (not guaranteed delivery), and shuffle-all actions. Custom events count toward Plausible's usage limits.
4. Verify the deployed installation using Plausible's site installation checker and dashboard. A configured script alone does not confirm that data is being received. To disable analytics, empty the meta tag and redeploy.

The app sends only the event names without custom properties. It replaces the page URL with the fixed site URL, removes query strings and reduces referrers to their origin. Plausible may receive standard request metadata including IP address and user-agent; its [data policy](https://plausible.io/data-policy) describes its handling. Plausible's site settings can enable other measurements, but the integration filters out events other than pageviews and the four named events. Review the [privacy notice](privacy.html), Plausible's policies, and applicable consent/disclosure requirements before enabling analytics.

## Make a cat

Scroll through the categories and choose an item and color. Each color picker includes the same expanded palette alongside its original colors. Mix fur, ears, markings, hair, expressions, eyewear, horns, hats, headbands, earmuffs, paws, held items, wings, tails, effects, companions, and more. Use **Other ear** and **Other eye** to choose different styles on each side, and **Two-tone** under **Eye colors** for a different right-eye color; iris colors show with open-eye styles. Optional parts have a **None** choice and can be combined across categories.

For adjustable parts, use the sliders to change position, size, or rotation; **Reset part** resets just those adjustments. **Shuffle look** changes items and colors while keeping adjustments; **Shuffle all** also randomizes adjustments. **Reset all** restores the starting cat.

**Download PNG** exports a 1200 × 1200 image. A share button is available when the browser supports sharing image files. **Save cat** stores a named copy that can be loaded, renamed, or deleted from **Your saved cats**. The current draft is saved automatically. Saves are local to the current browser and device, and may be removed when browser data is cleared. If browser storage is unavailable or contains invalid data, the app warns you and keeps the editor usable without overwriting existing data.

Earlier Little Persona human-character saves are left untouched in browser storage but are not compatible with or displayed in the cat maker.
Existing Pocket Paws cat saves remain available when the new categories are added.

This is a single original cat maker, not a platform for uploading or publishing character packs.

## Tests

Run `node --test` with Node.js 18 or newer. The responsive browser check runs when Chrome or Chromium is installed; set `CHROME_BIN` if it is not in a standard location.
