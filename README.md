# Kimi Antonelli — Interactive Fan Concept

A one-page editorial motorsport website concept inspired by the interaction quality of premium Formula 1 driver sites. This is an unofficial fan-made project and is not affiliated with Mercedes-AMG PETRONAS or Formula 1.

## Run locally

Run a local static server from the repository root, then open the local address in a modern browser. For example, run `python -m http.server 8000` and visit `http://localhost:8000`. No build step or package installation is required. Opening the file directly with `file://` may disable the WebGL image effect because browsers restrict local image access.

## Local images

The page uses these committed assets:

- `assets/kimi-hero.webp` — main hero portrait.
- `assets/kimi-portrait.webp` — supporting On Track portrait.
- `assets/kimi-offtrack.webp` — Off Track portrait.
- `assets/kimi-helmet-2026.webp` — selected front-view helmet.

Keep the paths and file extensions exact. The page includes remote recovery fallbacks, but the local images are the primary source. Confirm image usage rights before public release.

## Publish with GitHub Pages

1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`, then save.
4. Wait for GitHub Pages to finish deployment.

Expected site address after Pages is enabled: https://hasbiel-ui.github.io/web-prototipe/

## Interactions

- Cinematic hero entrance with staggered typography and image reveal.
- Oversized hero typography and staggered GSAP entrance.
- Pointer-following WebGL fluid reveal: the cursor paints a soft trail that reveals the direct-to-camera portrait with a refractive liquid edge.
- Scroll-aware header/navigation, full-screen menu, and reveal-on-scroll sections.
- 3D tilt on the 2026 helmet plus accessible detail modal.

## Accessibility and performance

- Keyboard-operable menu and helmet modal.
- Focusable content is held behind the intro until it is dismissed.
- Reduced-motion preference is respected.
- A no-JavaScript fallback keeps the page content readable.
- The fluid animation stops requesting frames when its trail settles or the hero leaves the viewport.

## Main files

- `index.html` — page structure, styles, navigation and page interactions.
- `js/hero-interaction.js` — WebGL fluid cursor-reveal effect.
- `CLAUDE.md` — primary project instructions for Claude Code.
- `CLAUDE_BRIEF.md` — detailed design and implementation handoff brief.
- `assets/README.md` — exact image mapping.
