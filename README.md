# Kimi Antonelli — Interactive Fan Concept

An unofficial motorsport fan concept built around Kimi Antonelli. The existing multi-section site remains intact; only the hero interaction has been replaced with the Claude-supplied aligned-pair fluid helmet reveal.

## Hero interaction

- `assets/kimi-straight.webp` — transparent direct-facing Kimi portrait without a helmet.
- `assets/kimi-helmet-on.webp` — the same portrait and framing with the 2026 helmet composited onto Kimi.
- `js/hero-interaction.js` — standalone WebGL1 / GLSL trail renderer, with no Three.js, bundler or other JavaScript dependency.

Both reveal images are RGBA WebP with matching 768×720 dimensions and identical framing. The shader paints thin, tapered, nearly horizontal ribbons into a ping-pong simulation texture. The ribbons are gently advected and fade; inside them, the helmet-on portrait is revealed with slight refraction. The demo includes a two-stroke intro sweep, mouse interaction, and touch drag.

## Restored existing image assets

The 7,500-byte truncated copies of `kimi-portrait.webp`, `kimi-offtrack.webp`, and `kimi-helmet-2026.webp` were replaced by complete versions from the original image asset pack. Their paths and names remain unchanged, so existing sections continue to work.

## Fallbacks and performance

- The direct-facing portrait stays visible if image loading or WebGL initialization fails.
- Reduced-motion preference skips the animation.
- Rendering pauses when the hero is off-screen or the browser tab is hidden.
- The render loop stops once the fluid trail and parallax settle.
- Use a local static server (for example `python -m http.server 8000`); do not open the page with `file://`.

## Main sections

The existing Story, On Track, Off Track, 2026 Helmet gallery, navigation/menu, modal and fan-concept disclaimer remain in the original page.

## GitHub Pages

The project remains a static GitHub Pages site at https://hasbiel-ui.github.io/web-prototipe/
