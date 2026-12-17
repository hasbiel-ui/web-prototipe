# Kimi Antonelli — Interactive Fan Concept

A one-page editorial motorsport website concept inspired by the interaction quality of premium Formula 1 driver sites. This is an unofficial fan-made project and is not affiliated with Mercedes-AMG PETRONAS or Formula 1.

## Run locally

Open `index.html` in a modern browser. No build step or package installation is required.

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

- Cinematic intro screen with **Load Antonelli**.
- Oversized hero typography and staggered GSAP entrance.
- Pointer-following liquid distortion with eased lens movement and speed-sensitive displacement.
- **Tap to lock / Back to scroll** hero control, with touch fallback.
- Scroll-aware header/navigation, full-screen menu, and reveal-on-scroll sections.
- 3D tilt on the 2026 helmet plus accessible detail modal.

## Accessibility and performance

- Keyboard-operable menu and helmet modal.
- Focusable content is held behind the intro until it is dismissed.
- Reduced-motion preference is respected.
- A no-JavaScript fallback keeps the page content readable.
- The liquid animation stops requesting frames when it settles or is locked.

## Main files

- `index.html` — page, styles and client-side interactions.
- `CLAUDE.md` — primary project instructions for Claude Code.
- `CLAUDE_BRIEF.md` — detailed design and implementation handoff brief.
- `assets/README.md` — exact image mapping.
