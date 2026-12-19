# CLAUDE.md — Kimi Antonelli Website

## Project
Maintain the existing multi-section fan concept in hasbiel-ui/web-prototipe. It is unofficial and is not affiliated with Mercedes-AMG PETRONAS or Formula 1.

The design may take interaction inspiration from https://landonorris.framer.website/ only as a behavior reference. Do not copy its source code, logo, exact styling, text, or assets.

## Read before editing
1. This file.
2. CLAUDE_BRIEF.md.
3. assets/README.md.
4. The repository's current index.html, hero script and asset dimensions.

## Site architecture
- Root index.html is the complete, multi-section site. Do not replace it with the standalone demo index.html from Claude's kimi-fluid-reveal.zip.
- js/hero-interaction.js contains the custom WebGL1/GLSL reveal engine.
- The hero integration and all required image assets are committed to feature branch feature/claude-matched-helmet-reveal and included in PR #2. After merge, this implementation becomes part of main.
- No Three.js, bundler, package manager, build step, API key or server-side code is required.
- GitHub Pages target remains branch main, folder /(root): https://hasbiel-ui.github.io/web-prototipe/

## Hero reveal specification
The intended behavior is the visual treatment shown in the user's Lando Norris screenshot: a torn, tapered, nearly horizontal liquid ribbon moves across Kimi's face. Inside the stroke, reveal the same portrait with Kimi wearing his 2026 helmet. The trail should displace/refraction-distort slightly, follow pointer motion smoothly, and settle/fade after the pointer leaves. This is an original WebGL1/GLSL implementation, not Three.js.

The hero is wired through data-kimi-reveal on .hero-frame:
- Base: assets/kimi-straight.webp
- Reveal: assets/kimi-helmet-on.webp

These must remain transparent RGBA WebP files with exactly matching size and framing (768×720). The helmet-on image is already composited; do not replace it with a separate floating helmet sticker or try to reposition the helmet independently. The automatic two-stroke intro, paper contour texture, smoke reveal background, touch dragging, reduced-motion fallback and off-screen pause are part of the intended effect.

## Assets
The feature branch contains all five verified image files:
- assets/kimi-portrait.webp — full front-facing supporting portrait.
- assets/kimi-offtrack.webp — full Off Track portrait.
- assets/kimi-helmet-2026.webp — full front-view helmet for the gallery/modal.
- assets/kimi-straight.webp — transparent direct-facing Kimi portrait without a helmet.
- assets/kimi-helmet-on.webp — matching portrait with the 2026 helmet composited onto Kimi.

All five uploaded files were verified against the prepared source assets by their Git blob SHA. The reveal pair are RGBA WebP images with identical 768×720 framing. The three previously truncated files are replaced on this branch.

The original asset archive and Claude's reveal ZIP are different packages. Preserve the full existing repository page and lower sections.

## Preserve the site
Keep the Story, On Track, Off Track, 2026 Helmet gallery/modal, navigation/menu, scroll reveals, keyboard behavior, accessible helmet modal, footer and fan-made disclaimer. Do not replace the full design with a generic template. Make focused changes only.

## Engineering and accessibility
- Keep paths and file casing exact.
- Keep the static portrait fallback visible if image loading or WebGL fails.
- Support mouse, touch-drag and vertical touch scrolling.
- Respect prefers-reduced-motion.
- Pause when the tab is hidden or the hero is off-screen; do not render continuously while idle.
- Keep keyboard navigation, focus states, Escape handling and responsive layout intact.
- Do not invent race results, statistics, biography claims or endorsements.

## Verification before merge
1. Check every local image path exists.
2. Confirm all five image files are present; the uploaded Git blob SHAs match the prepared source files, and the reveal pair are RGBA WebP, 768×720.
3. Run node --check js/hero-interaction.js.
4. Test the hero in a real browser at desktop and mobile widths, with mouse, touch and reduced motion.
5. Do not claim visual shader testing unless it was actually done.

## Current status
- The hero HTML, WebGL1/GLSL engine and documentation changes are committed to the feature branch and Draft PR #2.
- All five required binary image files have been uploaded and verified on the feature branch.
- Browser-level visual verification has not yet been performed; do not claim the shader has been visually tested.
