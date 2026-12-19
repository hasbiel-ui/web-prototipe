# Claude Handoff Brief — Kimi Antonelli

## Objective
Integrate the supplied Claude liquid helmet-reveal effect into the current full website. The user wants the horizontal, torn ribbon reveal shown in their Lando Norris reference—not a circular cursor, a simple displacement lens or a floating helmet sticker. The implementation must be original and must not copy Lando's source or branding.

## Important source distinction
There are three different things:
1. The repository's current root index.html is the full website with navigation and multiple sections.
2. kimi-fluid-reveal.zip contains a standalone demo index.html, the reveal script and a matched portrait pair. Its root HTML must NOT replace the repository's full page.
3. The separate original Kimi image asset pack contains the source images for the three existing site images that are corrupted in main.

## Current feature-branch implementation
PR #2: https://github.com/hasbiel-ui/web-prototipe/pull/2
Branch: feature/claude-matched-helmet-reveal

The existing full site is preserved. Only the hero markup/styles and hero script have been changed. The hero uses data-kimi-reveal with:
- assets/kimi-straight.webp as the transparent direct-facing base portrait.
- assets/kimi-helmet-on.webp as the same portrait with the helmet composited onto Kimi.

The images must have identical 768×720 RGBA framing. The WebGL1/GLSL engine in js/hero-interaction.js paints narrow, tapered, almost horizontal ribbons into a ping-pong simulation texture. The liquid field is gently advected and fades; inside the ribbon the helmet-on layer appears, with subtle refraction. It includes an automatic two-stroke intro, mouse interaction, touch drag, reduced-motion fallback and off-screen/hidden-tab pause. This is a custom WebGL1 implementation, not Three.js.

## Uploaded and verified image files
All five required files have been uploaded to assets/ on the feature branch:
- kimi-portrait.webp
- kimi-offtrack.webp
- kimi-helmet-2026.webp
- kimi-straight.webp
- kimi-helmet-on.webp

Each uploaded file's Git blob SHA was checked against the prepared source file. The matched hero pair are transparent 768×720 RGBA WebP files. The three previously truncated supporting images have been restored.

## Protect the rest of the website
Do not delete or replace Story, On Track, Off Track, helmet gallery/modal, nav/menu, footer or disclaimer. Do not copy the Claude demo's whole HTML file into the repository. All five image paths now resolve on the feature branch; confirm the PR contents before merging.

## Verification
node --check passes for the hero script. All five image assets are present and SHA-verified on the feature branch. The shader has not yet been visually tested in a browser.
