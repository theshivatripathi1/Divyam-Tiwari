# Divyam Tiwari · A portrait in eight moments

A personal portfolio built with React, TypeScript and Vite. The eight portraits, DT monogram and fonts load locally. The page includes an introduction, a gallery and four interests.

## View the portfolio

Open **Divyam-Tiwari.html** in a browser for an offline copy. Choose a thumbnail or use the arrows to change the cover. Select a portrait to see the full frame. Use the arrow keys or swipe to move through the gallery. Press Escape or use the close button to return to the page.

**Divyam-Tiwari-Screenshots.html** contains desktop and phone screenshots for comparison.

## Publish with GitHub Pages

The [docs](docs/) folder contains the complete static website. It is ready to serve at the repository path without a build step.

1. In this repository, open **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose **main** and **/docs**, then select **Save**.
4. When deployment finishes, use **Visit site** on the Pages screen.

GitHub Pages support for private repositories depends on the account plan. If unavailable, deploy the contents of `docs/` to a static host with `index.html` at the site root.

**Privacy** — The website shows the eight optimized portraits. Anyone who can access the site can download them. A Pages site can be public even when its repository is private. The robots settings discourage indexing but do not restrict access.

The private [owner](owner/) directory holds the supplied phone number in `contact.json` and all eight full-resolution PNGs in `originals/`. These files stay outside the published site. Keep the repository and full archive private to protect them. Making the repository public also exposes its commit history.

## Edit the portfolio

Use Node.js 24 and npm. From the project directory run

```sh
npm ci
npm run dev
```

- Edit the biography, interests, captions, image descriptions and focal points in [src/profile.ts](src/profile.ts). The page title and description are in [index.html](index.html).
- To change the photographs, replace the corresponding files in `owner/originals/` and run `npm run portraits -- owner/originals`. The [shot list](notes/art-direction.md) maps each original to its gallery position. The script generates WebP variants and [src/portraits.json](src/portraits.json) without editing the originals.
- The phone number is stored privately. To display a call link, verify the number in `owner/contact.json`, copy it to `contact.publicPhone` in `src/profile.ts` and set `contact.approved` to `true`. Rebuilding then includes the number in the website and the offline copy. The default privacy test expects the link to be hidden.
- After editing, run `npm run pages`. Commit the updated source, `docs/` and offline copy to `main`. If Pages is enabled, GitHub will publish the updated website.

## Build and test

| Command | Result |
| --- | --- |
| `npm run build` | Type-checks and builds a prerendered site in `dist/` |
| `npm run preview` | Serves the local production build |
| `npm run offline` | Rebuilds the site and the standalone HTML file |
| `npm run pages` | Refreshes the production build, standalone HTML and GitHub Pages folder |
| `npm run lint` | Checks source, tools, configuration and tests |
| `npm test` | Tests the production build on port 4173 |

Run the build before the tests. Playwright uses system Chromium at `/usr/bin/chromium` when present. Otherwise run `npx playwright install chromium`. The image dimension checks use the supplied 1122 × 1402 set.

Font and runtime licenses are in [public/licenses](public/licenses/).
