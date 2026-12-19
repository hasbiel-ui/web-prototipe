# Claude Handoff Brief — Kimi Antonelli

## Objective
Integrate the supplied Claude liquid helmet-reveal effect into the current full website. The user wants the horizontal, torn ribbon reveal shown in their Lando Norris reference—not a circular cursor, a simple displacement lens or a floating helmet sticker. The implementation must be original and must not copy Lando's source or branding.

## Important source distinction
There are three different things:
1. The repository's current root index.html is the full website with navigation and multiple sections.
2. kimi-fluid-reveal.zip contains a standalone demo index.html, the reveal script and a matched portrait pair. Its root HTML must NOT replace the repository's full page.
3. The separate original Kimi image asset pack contains the source images for the three existing site images that are corrupted in main.

## Current feature-branch implementation
Draft PR #2: https://github.com/hasbiel-ui/web-prototipe/pull/2
Branch: feature/claude-matched-helmet-reveal

The existing full site is preserved. Only the hero markup/styles and hero script have been changed. The hero uses data-kimi-reveal with:
- assets/kimi-straight.webp as the transparent direct-facing base portrait.
- assets/kimi-helmet-on.webp as the same portrait with the helmet composited onto Kimi.

The images must have identical 768×720 RGBA framing. The WebGL1/GLSL engine in js/hero-interaction.js paints narrow, tapered, almost horizontal ribbons into a ping-pong simulation texture. The liquid field is gently advected and fades; inside the ribbon the helmet-on layer appears, with subtle refraction. It includes an automatic two-stroke intro, mouse interaction, touch drag, reduced-motion fallback and off-screen/hidden-tab pause. This is a custom WebGL1 implementation, not Three.js.

## Five binary files still required
The main branch currently has three corrupt files, each exactly 7,500 bytes:
- assets/kimi-portrait.webp
- assets/kimi-offtrack.webp
- assets/kimi-helmet-2026.webp

A ready-to-upload ZIP contains complete replacements for those three files plus the new pair:
- assets/kimi-straight.webp
- assets/kimi-helmet-on.webp

The ZIP is a separate ChatGPT-provided asset package and is not inside the Claude demo ZIP. Upload all five files to assets/ on the feature branch. Confirm that all three legacy files are larger than 7,500 bytes and that the reveal pair are both 768×720 RGBA WebP before making PR #2 ready or merging it.

## Protect the rest of the website
Do not delete or replace Story, On Track, Off Track, helmet gallery/modal, nav/menu, footer or disclaimer. Do not copy the Claude demo's whole HTML file into the repository. Do not merge PR #2 while its image paths are unresolved.

## Verification
node --check passes for the hero script. Asset references remain pending until the five binary files are uploaded. The shader has not yet been visually tested in a browser.
