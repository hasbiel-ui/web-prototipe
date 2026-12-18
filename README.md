# Kimi Antonelli — Interactive Fan Concept

An unofficial, one-page motorsport fan concept built around Kimi Antonelli. The site uses a cinematic editorial layout, oversized condensed type and a cursor-reactive image reveal inspired by the interaction quality of premium driver websites. It is not affiliated with Formula 1 or Mercedes-AMG.

## Run locally

Run a static server from the repository root, for example: python -m http.server 8000. Then open http://localhost:8000. No build step or package installation is needed. A local server is recommended because browsers may restrict image loading from file URLs.

## Main sections

- Hero: Kimi's portrait, oversized title, floating 2026 helmet and WebGL cursor reveal.
- Story: concise editorial introduction.
- On Track: portrait card and driver-number information panel.
- Off Track: supporting portrait and editorial copy.
- Helmet: interactive 2026 helmet display and accessible detail modal.
- Footer: official links and fan-concept disclaimer.

## Interactions

- Staggered hero entrance.
- Pointer-painted WebGL mask with a broader, refractive liquid reveal and teal glass edge.
- Touch fallback and reduced-motion support.
- Scroll-aware navigation, full-screen menu and reveal-on-scroll sections.
- Subtle helmet tilt and keyboard-accessible detail modal.

## Assets

All images are local to the assets folder. Keep filenames and letter casing exact. The 2026 helmet is clipped to its outer silhouette in CSS, preserving its white livery panels while removing the surrounding white rectangle.

## Publish with GitHub Pages

In Settings → Pages, select Deploy from a branch, choose main and /(root), then save. GitHub Pages publishes the root index.html without a separate build command.

Expected address: https://hasbiel-ui.github.io/web-prototipe/
