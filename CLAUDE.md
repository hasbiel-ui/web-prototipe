# CLAUDE.md — Kimi Antonelli Website

## Project purpose
Build and maintain a premium, cinematic, interactive one-page fan concept for Andrea Kimi Antonelli:
https://github.com/hasbiel-ui/web-prototipe

This is an unofficial fan-made concept, not an official Mercedes-AMG PETRONAS or Formula 1 website. The design may take interaction inspiration from https://landonorris.framer.website/, but must not copy its source code, exact branding, layout, text, or assets.

## Read before editing
1. Read this file.
2. Read `CLAUDE_BRIEF.md` for the fuller design handoff.
3. Read `assets/README.md` for the exact current image inventory.
4. Inspect the current `index.html` and relevant asset dimensions before making changes.

This file records the latest project instructions. If an older statement in `CLAUDE_BRIEF.md` conflicts with this file or with a newer direct user request, follow the newer instruction.

## Current technical setup
- Entry point: `index.html` at repository root.
- Architecture: one-page HTML/CSS in `index.html`; the hero effect is an ES module in `js/hero-interaction.js` using Three.js 0.187.0.
- No build step, package manager, Node build requirement, or server-side code. Three.js is loaded as a pinned browser ES module from jsDelivr.
- Hosting target: GitHub Pages, branch `main`, folder `/(root)`.
- Static-site marker: `.nojekyll`.
- Keep the site compatible with the existing GitHub Pages URL:
  https://hasbiel-ui.github.io/web-prototipe/
- Do not change Pages settings, workflows, repository visibility, or deployment configuration unless the user explicitly asks or a demonstrated technical issue requires it.

## Current assets
The committed files in `assets/` are:
- `assets/kimi-hero.webp` — Kimi in black Mercedes racewear, arms crossed.
- `assets/kimi-portrait.webp` — front-facing portrait in black racewear.
- `assets/kimi-offtrack.webp` — portrait in a white Mercedes team shirt.
- `assets/kimi-helmet-2026.webp` — front-view 2026 helmet.

Use exact spelling, casing, and extensions. Do not reference files that do not exist. In particular, `kimi-helmet-2026.png` is not present. Do not replace supplied local images with random hotlinked images. Confirm usage rights before public release.

## Latest creative direction from the user
The user has clarified that the current cursor effect does not look like the interaction they intended.

The target is a striking, premium hero interaction inspired by the cursor-reactive image treatment on the Lando Norris reference:
- Make Kimi the dominant hero subject.
- The desired Kimi portrait should face straight toward the viewer, with both eyes looking directly into the camera.
- The user wants a direct-to-camera Kimi image and a 2026 helmet. The current Claude update implements a portrait reveal through the liquid cursor mask and displays the helmet as a separate floating sticker and gallery asset; it does not yet place the helmet on Kimi's head. Do not claim that it does. A future helmet-on-head composite requires a properly aligned transparent portrait/helmet composite and should be treated as a separate design step.
- The cursor interaction must be obvious and directly tied to the pointer location: a smooth liquid / lens / displacement-style image distortion or reveal that follows the cursor, responds naturally as it moves, and settles back when the pointer leaves.
- The interaction should affect the Kimi hero image itself. A small decorative lens, generic parallax, a standalone floating helmet, a 3D product tilt, or a subtle filter that is barely noticeable is not an acceptable substitute.
- Preserve image quality and face recognizability. Do not stretch or distort the entire page.
- On touch devices, provide a graceful static or tap-triggered fallback; do not require a mouse.
- Treat the Lando Norris site as a reference for interaction quality and feel only. Do not copy its code or visual identity.

If the required source assets for a believable helmet-on-head composite are missing, inspect the available assets first. Do not pretend that an unsuitable generated or precomposed image is a separate transparent layer. Explain the missing asset clearly and build the interaction so the correct image can be substituted later.

## Preserve the existing site
The current page already contains a cinematic intro, hero typography, pointer distortion logic, parallax, navigation/menu, scroll reveals, helmet showcase, and an accessible helmet modal. Inspect the implementation before changing it.

Make incremental, focused improvements. Do not replace the page with a generic template or rewrite the whole file just to add one feature. Preserve existing sections and working interactions unless the requested change requires otherwise.

## Engineering rules
- Keep the site lightweight and dependency-free where practical.
- Do not add a framework, bundler, server, API key, or paid service without explaining why and getting the user's agreement.
- Keep HTML semantic and responsive; use meaningful alt text and accessible control labels.
- Support keyboard navigation, visible focus, Escape to close overlays, and `prefers-reduced-motion`.
- Use pointer effects only where hover/fine pointer is available; do not break touch scrolling.
- Avoid horizontal overflow and layout shifts.
- Keep local image paths exact and add sensible loading/error fallbacks.
- Do not invent Kimi's race results, titles, statistics, biography details, or official endorsements.
- Keep the fan-made disclaimer visible.

## Safe Git workflow
- Work on a separate branch named `claude/<short-task-name>` when using a GitHub-connected coding session.
- Do not push directly to `main` or overwrite another person's changes.
- Prefer a pull request so the repository owner can review the diff before merging.
- Before editing an existing file, inspect its current version. Keep changes scoped to the requested task.
- Never add secrets, access tokens, private keys, or personal account information to the repository.

## Verification required before claiming success
At minimum:
1. Check that every referenced local asset exists with exact casing.
2. Check JavaScript syntax and browser-console errors where browser testing is available.
3. Check desktop and mobile layouts, including roughly 360px, 390px, 768px, and 1440px widths.
4. Test the cursor effect with a mouse and the fallback on touch / reduced-motion settings.
5. State clearly what was actually tested. Do not claim visual/browser verification if only static code inspection was performed.

## How to report work
After each task, summarize:
- Files changed.
- What changed and why.
- Tests actually run and their results.
- Any limitations or follow-up assets needed.

Keep explanations beginner-friendly. The repository owner prefers clear, practical instructions and does not want unnecessary technical complexity.

## Current implementation update (18 Dec 2026)
- `index.html` now contains the revised cinematic hero, navigation, responsive sections, helmet gallery and accessible modal.
- `js/hero-interaction.js` implements a Three.js/WebGL2 ping-pong GLSL fluid mask: a mouse trail reveals `assets/kimi-helmet-2026.webp` over the direct-facing `assets/kimi-portrait.webp`, with a frayed horizontal ribbon, displacement and a fading tail.
- The hero helmet sticker and gallery use the committed `assets/kimi-helmet-2026.webp` file. The 2025 archive tile was omitted because no archive image is currently committed.
- Keep the project build-free and GitHub Pages compatible. Test from localhost or GitHub Pages; `file://` may not permit the WebGL image texture.
- The current effect has passed static JavaScript syntax checking, but visual browser testing is still required before claiming it is fully verified.


## Latest user-directed interaction (19 Dec 2026)
- Prioritize the helmet reveal animation; do not redesign the overall UI in this task.
- The hero base is the front-facing Kimi portrait (`assets/kimi-portrait.webp`). The helmet image (`assets/kimi-helmet-2026.webp`) is the shader reveal texture, not a separate floating sticker.
- The effect is an original Three.js 0.187.0 / GLSL implementation inspired by the visible Lando Norris reference behavior. Do not copy its source, logo, assets, or exact brand styling.
- The simulation uses ping-pong render targets, a frayed horizontal mouse-trail mask, fluid displacement, a helmet-silhouette mask, and a fading tail. The opening auto sweep demonstrates the interaction.
- Keep the static image visible when Three.js, the CDN, WebGL2, or shader setup is unavailable. Honor reduced motion, pause when hidden/offscreen, and preserve touch drag/vertical scroll behavior.
- Three.js is pinned by an import map in `index.html`; the interaction file is loaded as `type=module`.
- Browser-level visual/shader testing must be reported honestly; a passing JavaScript syntax check alone does not verify the rendered effect.


## Latest integration note (19 Dec 2026)
The hero in the existing repository page uses `data-kimi-reveal` on `.hero-frame`, with the 768×720 transparent `kimi-straight.webp` / `kimi-helmet-on.webp` matched pair. This integrates the effect from the supplied ZIP without replacing the site's full-page `index.html`. The three 7,500-byte legacy image files in main were restored from the separate original Kimi image asset pack. Keep the older gallery and Off Track sections intact.
