# Kimi Antonelli — Interactive Fan Concept

An unofficial, one-page motorsport fan concept built around Kimi Antonelli. The site uses a cinematic editorial layout, oversized condensed type and a pointer-reactive helmet reveal inspired by the interaction quality of premium driver websites. It is not affiliated with Formula 1 or Mercedes-AMG.

## Run locally

Run a static server from the repository root, for example `python -m http.server 8000`, then open `http://localhost:8000`. No build step or package installation is needed. A local server is recommended because browsers may restrict image loading from `file://` URLs.

## Main sections

- Hero: direct-facing Kimi portrait with a pointer-painted helmet reveal.
- Story: concise editorial introduction.
- On Track: portrait card and driver-number information panel.
- Off Track: supporting portrait and editorial copy.
- Helmet: interactive 2026 helmet display and accessible detail modal.
- Footer: official links and fan-concept disclaimer.

## Three.js helmet reveal

The hero loads Three.js `0.187.0` as a pinned ES module from jsDelivr. `js/hero-interaction.js` uses GLSL shader materials and two ping-pong render targets to create a decaying, advected mouse-trail mask. The trail is a frayed horizontal ribbon that reveals the 2026 helmet texture over Kimi's direct-facing portrait, with liquid displacement and a restrained coloured edge.

The helmet is a reveal texture, not a separate floating sticker. The helmet layer is masked to its silhouette, so the surrounding white image background does not appear.

## Interactions and fallbacks

- A short automatic intro sweep demonstrates the effect when the hero first appears.
- Mouse movement paints and extends the trail; it fades naturally after the pointer leaves.
- Touch input paints while the user drags; vertical scrolling remains available.
- `prefers-reduced-motion`, missing Three.js/CDN access, WebGL failure, and context loss leave the normal portrait visible.
- The renderer pauses when the hero is outside the viewport or the browser tab is hidden.

## Assets

Images are stored locally in `assets/`. Keep filenames and letter casing exact. Confirm image usage rights before public release.

## Publish with GitHub Pages

In **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/(root)`, then save. GitHub Pages publishes the root `index.html` without a separate build command.

Expected address: https://hasbiel-ui.github.io/web-prototipe/
