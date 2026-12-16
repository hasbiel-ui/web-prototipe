# Claude Handoff Brief — Kimi Antonelli Website

## Goal
Continue and polish the existing website in `hasbiel-ui/web-prototipe`:
https://github.com/hasbiel-ui/web-prototipe

Build a premium, highly interactive, cinematic one-page fan concept for Andrea Kimi Antonelli. The reference is the interaction quality and editorial rhythm of the Lando Norris website, not a copy of its branding, source code, copy, or assets. The identity must stay Kimi Antonelli / Mercedes-inspired, with the selected 2026 helmet as a signature visual.

## Current project state
- Default branch: `main`
- Current entry point: `index.html`
- Current implementation: single-file HTML/CSS/JS, no build step.
- Uses Google Fonts (Barlow Condensed and DM Sans), GSAP CDN for hero entrance, native IntersectionObserver for reveal/active navigation, CSS/SVG filter for pointer distortion.
- Designed for GitHub Pages at `https://hasbiel-ui.github.io/web-prototipe/` once Pages is enabled.
- The current `index.html` has already been updated to point at the selected local asset names and retains remote fallback images. Do not discard these changes.

## User's selected images and exact asset mapping
Extract the supplied asset bundle into the repository root so the site has this structure:

```
web-prototipe/
  index.html
  CLAUDE_BRIEF.md
  assets/
    README.md
    kimi-hero.webp
    kimi-portrait.webp
    kimi-offtrack.webp
    kimi-helmet-2026.png
    archive/
      kimi-helmet-2025-side.webp
```

Use the supplied files as follows:
1. `assets/kimi-hero.webp` — Kimi in black Mercedes racewear, arms crossed, red/pink blurred lights behind him. This is the main hero portrait. It has the strongest cinematic composition and should be the dominant visual on the right side of the hero.
2. `assets/kimi-portrait.webp` — Kimi in black Mercedes racewear, closer front-facing portrait, hand/thumb visible. Use as a supporting driver/race profile image, not as the hero.
3. `assets/kimi-offtrack.webp` — Kimi looking sideways in a white Mercedes team shirt, warm blurred lights. Use in the Off Track / editorial section.
4. `assets/kimi-helmet-2026.png` — supplied front view of Kimi's 2026 helmet, transparent-background cutout. Use this for the helmet sticker, helmet showcase, and modal. Preserve the user's exact helmet design; do not replace it with a generic helmet.
5. `assets/archive/kimi-helmet-2025-side.webp` — the side-view helmet image whose uploaded filename identifies it as 2025. It can be shown only as a clearly labelled 2025 archive/reference, never labelled as the 2026 helmet.

The image bundle is supplied separately. Add these files to the paths above and commit them. The existing HTML fallback URLs are temporary only; after the local assets are present, local files must load first.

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
- [ ] The front helmet loads from `assets/kimi-helmet-2026.png` with a clean edge and no white rectangle.
- [ ] The 2025 side helmet is not misrepresented as a 2026 livery.
- [ ] Hero title and portrait enter smoothly on page load.
- [ ] Cursor distortion follows the cursor, remains smooth, and resets.
- [ ] Menu, nav, scroll reveals, helmet tilt, and modal work by mouse and keyboard as appropriate.
- [ ] Touch/mobile fallback works.
- [ ] No horizontal overflow, missing images, console errors, or false factual claims.
- [ ] GitHub Pages serves the page correctly from the repository root.

## How to work
First inspect the current `index.html` and this brief. Preserve the chosen composition and the user's images. Make incremental changes, test them, and summarize exactly which files changed and which behaviors were verified. Do not replace the whole design with a generic template.


## Current implementation update (16 Dec 2026)
The page now includes a cinematic entry screen with a `Load Antonelli` button and a progress-line reveal. The hero also has a visible `Tap to lock / Back to scroll` control, keyboard/click support, and a touch tap effect. Cursor movement modulates the SVG displacement strength and turbulence; the effect fades/reset when the cursor leaves. The menu uses `aria-hidden` and `inert` state changes, and the helmet dialog restores keyboard focus when closed.

Before modifying these interactions, inspect the current JavaScript near `loadButton`, `animateLiquid`, `setHeroLock`, and `openHelmet`. Preserve them unless a specific bug is demonstrated.
