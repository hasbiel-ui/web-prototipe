# Claude Handoff Brief — Kimi Antonelli Website

## Goal
Continue and polish the existing website in `hasbiel-ui/web-prototipe`:
https://github.com/hasbiel-ui/web-prototipe

Build a premium, highly interactive, cinematic one-page fan concept for Andrea Kimi Antonelli. The reference is the interaction quality and editorial rhythm of the Lando Norris website, not a copy of its branding, source code, copy, or assets. The identity must stay Kimi Antonelli / Mercedes-inspired, with the selected 2026 helmet as a signature visual.

## Current project state
- Default branch: `main`
- Current entry point: `index.html`
- Current implementation: single-file HTML/CSS/JS, no build step.
- Uses Google Fonts (Barlow Condensed and DM Sans), GSAP CDN for hero entrance, native IntersectionObserver for reveal/active navigation, and a WebGL1 fluid cursor reveal in `js/hero-interaction.js`.
- Designed for GitHub Pages at `https://hasbiel-ui.github.io/web-prototipe/` once Pages is enabled.
- The current site uses local images already committed to `assets/` and the external hero interaction script at `js/hero-interaction.js`. Do not add references to assets that are not committed.

## Actual image assets committed to main

The current `assets/` folder contains these files:

1. `assets/kimi-hero.webp` — Kimi in black Mercedes racewear, arms crossed; main hero portrait.
2. `assets/kimi-portrait.webp` — front-facing black racewear portrait; supporting driver/profile image.
3. `assets/kimi-offtrack.webp` — white Mercedes team shirt portrait; Off Track section.
4. `assets/kimi-helmet-2026.webp` — selected front-view 2026 helmet; sticker, showcase, and modal.

The HTML must use these exact paths and extensions. There is currently no `kimi-helmet-2026.png` and no `assets/archive/` directory. Do not create references to the missing 2025 side-view helmet unless that asset is supplied and committed later.

## Visual direction
- Editorial motorsport aesthetic; off-white/paper canvas, very dark charcoal, restrained Mercedes teal, bright acid-lime accent.
- Oversized condensed typography; strong asymmetry; generous whitespace; fine contour-line texture; small technical labels and number 12 details.
- Hero: large Kimi cutout/portrait aligned right, oversized KIMI / ANTONELLI typography behind/left, compact intro and CTA, season/driver details. Avoid a flat centered portrait layout.
- Keep hero image dominant and avoid too many competing stickers or badges.
- The user's preference is a three-quarter / slightly turned feeling rather than a flat passport-photo composition. Among the supplied options, the arms-crossed image is the best main visual; do not crop so tightly that hands, head, or shoulders feel awkward.
- 2026 front helmet image must be featured clearly, with a dark gallery background and a tasteful hover tilt.
- Keep copy restrained and factual. Do not call Kimi 2026 champion or invent race results, stats, team claims, or biography facts.

## Interactions to preserve and improve
1. Cinematic hero reveal on first load: staggered oversized title, portrait entrance, small metadata/CTA entrance.
2. Cursor-following liquid/ripple distortion directly over the Kimi hero portrait. It should follow the pointer smoothly and settle/reset when the pointer leaves. Avoid a crude static filter that barely reads as an interaction. If practical, improve with a displacement map/canvas/WebGL shader, but preserve a no-build GitHub Pages setup.
3. Subtle cursor parallax on the hero visual and small helmet sticker.
4. Header becomes translucent on scroll; active nav link updates by section.
5. Full-screen menu opens/closes cleanly and closes after selecting a section.
6. Scroll-triggered section reveals.
7. Helmet has a subtle 3D tilt that follows pointer, returns to neutral on pointer leave, and opens a detail modal on click/keyboard. Modal must close with close button, outside click, and Escape.
8. Custom cursor only on fine-pointer devices. Do not break touch scrolling/click targets.
9. Honor `prefers-reduced-motion`; include usable mobile/touch fallback for the hero effect.

## Sections
Keep the existing concise one-page structure unless there is a clear usability reason to adjust it:
- Hero / Home
- Intro statement / short brand narrative
- On Track
- Off Track
- 2026 Helmet feature
- Footer with clear fan-concept disclaimer and useful official links

## Technical expectations
- Keep GitHub Pages compatibility; do not require Node, a build tool, server-side rendering, or environment secrets.
- Prefer semantic HTML, accessible button/link names, keyboard support, meaningful alt text, and responsive image dimensions.
- Keep CSS and JS maintainable even if they remain in `index.html`. Avoid unnecessary frameworks.
- Verify every local asset URL matches the exact path and casing in the bundle.
- Add graceful image fallback/error handling; do not hide the main image if the local asset exists.
- Use image dimensions/aspect ratios to choose `object-fit` and `object-position`; don't crop Kimi's head or arms.
- Do not hotlink random low-quality images when local files are supplied.
- Keep third-party libraries to the minimum; explain any added dependency.
- Check mobile widths around 360px, 390px, 768px, and desktop 1440px.

## Acceptance checklist
- [ ] Local hero image loads from `assets/kimi-hero.webp`.
- [ ] Local portrait loads from `assets/kimi-portrait.webp`.
- [ ] Off Track image loads from `assets/kimi-offtrack.webp`.
- [ ] The front helmet loads from `assets/kimi-helmet-2026.webp` with a clean edge and no white rectangle.
- [ ] The 2025 side helmet is not misrepresented as a 2026 livery.
- [ ] Hero title and portrait enter smoothly on page load.
- [ ] Cursor distortion follows the cursor, remains smooth, and resets.
- [ ] Menu, nav, scroll reveals, helmet tilt, and modal work by mouse and keyboard as appropriate.
- [ ] Touch/mobile fallback works.
- [ ] No horizontal overflow, missing images, console errors, or false factual claims.
- [ ] GitHub Pages serves the page correctly from the repository root.

## How to work
First inspect the current `index.html` and this brief. Preserve the chosen composition and the user's images. Make incremental changes, test them, and summarize exactly which files changed and which behaviors were verified. Do not replace the whole design with a generic template.


## Current implementation update (18 Dec 2026)
The page now uses a WebGL1 fluid trail mask in `js/hero-interaction.js`. Pointer movement paints a soft trail that reveals `assets/kimi-portrait.webp` through the hero photo, adds a refractive liquid edge, and fades naturally. The helmet remains a separate sticker/gallery asset; it is not yet composited onto Kimi’s head. The old `Load Antonelli` intro and the old `animateLiquid` lens implementation are no longer part of the current page.

Before modifying these interactions, inspect `js/hero-interaction.js` and the inline script in `index.html`. Preserve the current pointer trail, touch fallback, reduced-motion fallback, menu, navigation, and accessible helmet modal unless a specific bug is demonstrated.


## Asset availability note
The current repository contains the main hero, front-facing portrait, off-track image and 2026 helmet WebP. The 2025 side-view archive image is not currently committed, so the website omits that archive tile rather than referencing a missing file.


## Visual refinement (18 Dec 2026)
- The hero uses the direct-gaze portrait as its reveal image. The floating 2026 helmet remains a separate signature asset; do not describe the supplied portrait as a photo of Kimi wearing the helmet.
- The WebGL cursor reveal uses a broader brush, stronger refraction, subtle RGB separation and a teal glass edge. Keep the trail smooth, legible and restrained.
- On Track pairs the portrait card with an editorial driver-number panel. Preserve this asymmetric two-column composition on desktop and stack it on mobile.
- The 2026 helmet image is clipped to its outer silhouette in CSS because the supplied WebP has a white background. Do not remove the white sponsor panels inside the helmet.
- The visual refinements are at the end of the stylesheet in index.html; review them before adding duplicate selectors.


## User-directed helmet reveal update (19 Dec 2026)
The latest request prioritizes the animation before any broader UI redesign. Use the supplied Lando Norris screenshot only as a visual behavior reference: a narrow, ragged horizontal fluid ribbon sweeps over the eye area and reveals helmet livery inside the trail. Build an original effect; do not copy any Lando source code, proprietary assets, logo, or exact branding.

The hero uses `assets/kimi-portrait.webp` as the direct-facing base image and `assets/kimi-helmet-2026.webp` as a helmet reveal texture. The helmet is composited through a GLSL silhouette mask rather than positioned as a floating sticker. `js/hero-interaction.js` is a Three.js 0.187.0 ES module using WebGL2 ShaderMaterials and ping-pong render targets. It simulates a frayed horizontal mouse-trail mask, a gently advected/fading liquid field, and displacement around the ribbon edge. An initial auto-sweep demonstrates the effect; pointer movement and touch-drag paint a trail that fades after release/leave.

Three.js is pinned in the HTML import map. If the CDN import or WebGL2 initialization fails, the normal portrait remains as the fallback. The effect also respects reduced-motion preferences and pauses while the document/hero is hidden. Do not claim the shader has been visually verified unless it has been run in a real browser.


## Claude draft integration (19 Dec 2026)
The ZIP is a standalone reveal demo. Its root `index.html` must NOT replace the existing full website. The effect engine and aligned transparent image pair are integrated into the current hero only. The matching pair is `assets/kimi-straight.webp` and `assets/kimi-helmet-on.webp`, both 768×720 RGBA. The hero canvas draws the base portrait and reveals the helmet-on layer using torn horizontal GLSL mouse trails. The script is vanilla WebGL1, not Three.js.

Also restored the three separate legacy WebP files in the repository that were truncated to exactly 7,500 bytes: `kimi-portrait.webp`, `kimi-offtrack.webp`, and `kimi-helmet-2026.webp`. The standalone ZIP does not contain these legacy images; they come from the earlier original asset pack. Do not remove or rename these paths because existing lower page sections use them.
