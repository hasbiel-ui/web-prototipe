# Kimi Antonelli — Interactive Fan Concept

A one-page editorial motorsport website concept inspired by the interaction quality of premium Formula 1 driver sites. This is an unofficial fan-made project and is not affiliated with Mercedes-AMG PETRONAS or Formula 1.

## Run locally

Open `index.html` in a modern browser. No build step is required.

## Add the selected photos

Download the image bundle prepared for this project and extract it. Upload the contents of its `assets/` folder into the repository's existing `assets/` folder. Keep the paths exact:

- `assets/kimi-hero.webp`
- `assets/kimi-portrait.webp`
- `assets/kimi-offtrack.webp`
- `assets/kimi-helmet-2026.png`
- `assets/archive/kimi-helmet-2025-side.webp`

The hero and supporting images are supplied by the site owner. The selected front helmet image has a transparent background. The side-view helmet belongs to the 2025 archive and must not be labelled as the 2026 design.

## Publish with GitHub Pages

1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`, then save.
4. Wait for GitHub Pages to finish deployment.

Expected site address after publishing: https://hasbiel-ui.github.io/web-prototipe/

## Interactions

- Cinematic intro screen with **Load Antonelli**.
- Oversized hero typography and staggered GSAP entrance.
- Cursor-following liquid distortion with speed-sensitive displacement.
- **Tap to lock / Back to scroll** hero control, with touch fallback.
- Scroll-aware header/navigation, full-screen menu, and reveal-on-scroll sections.
- 3D tilt on the 2026 helmet plus accessible detail modal.

## Main files

- `index.html` — page, styles and client-side interactions.
- `CLAUDE_BRIEF.md` — design and implementation handoff brief.
- `assets/README.md` — exact image placement guide.
