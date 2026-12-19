# Kimi Antonelli — Interactive Fan Concept

An unofficial motorsport fan concept for Kimi Antonelli. This branch preserves the existing multi-section site and replaces only the hero reveal with the Claude-supplied aligned-pair fluid helmet effect.

## Hero interaction

- assets/kimi-straight.webp — transparent, direct-facing Kimi portrait without a helmet.
- assets/kimi-helmet-on.webp — same portrait and framing with the 2026 helmet composited onto Kimi.
- js/hero-interaction.js — standalone WebGL1 / GLSL trail renderer; no Three.js, bundler or JavaScript dependency.

Both reveal images are RGBA WebP with matching 768×720 dimensions and identical framing. The shader paints thin, tapered, near-horizontal ribbons into a ping-pong simulation texture. The ribbons advect and fade; inside them, the helmet-on portrait appears with subtle liquid refraction. An automatic two-stroke intro demonstrates the animation; mouse movement and touch drag paint the trail.

## Uploaded image files

All five required images are present on the feature branch under assets/:
- kimi-portrait.webp — supporting portrait.
- kimi-offtrack.webp — Off Track portrait.
- kimi-helmet-2026.webp — 2026 helmet gallery image.
- kimi-straight.webp — transparent base portrait for the hero reveal.
- kimi-helmet-on.webp — matching transparent portrait with the helmet composited.

The uploaded Git blob SHAs were checked against the prepared source files. The two hero reveal images are RGBA WebP files with matching 768×720 dimensions and framing.

## Fallbacks and performance

- The direct-facing portrait remains visible if images fail to load or WebGL initialization fails.
- Reduced-motion preference skips the animation.
- Rendering pauses when the hero is off-screen or the browser tab is hidden.
- The render loop stops once the fluid trail and parallax settle.
- Run locally with a static server (for example: python -m http.server 8000); do not open the page with file://.

## Existing site sections

The Story, On Track, Off Track, 2026 Helmet gallery, navigation/menu, modal and fan-concept disclaimer remain in the repository's original full-page HTML. The standalone index.html from Claude's ZIP is a demo and must not replace the repository root page.

## GitHub Pages

After the feature branch is merged, the site remains at https://hasbiel-ui.github.io/web-prototipe/
