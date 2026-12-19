# Website assets

## Images on the feature branch
- kimi-hero.webp — Kimi arms-crossed portrait.
- kimi-portrait.webp — full front-facing supporting portrait.
- kimi-offtrack.webp — full Off Track portrait.
- kimi-helmet-2026.webp — full front-view 2026 helmet for the gallery/modal.
- kimi-straight.webp — transparent direct-facing Kimi portrait without a helmet.
- kimi-helmet-on.webp — same portrait/framing with the 2026 helmet composited onto Kimi.

## Hero reveal pair
The hero reveal pair (kimi-straight.webp and kimi-helmet-on.webp) are RGBA WebP files with identical 768×720 dimensions and matching framing. The WebGL1/GLSL engine uses them as the base and reveal textures.

All five new or restored image files were uploaded to assets/ on feature branch feature/claude-matched-helmet-reveal and their Git blob SHAs were verified against the prepared source files. The three supporting images that were truncated on the original main branch are restored on this branch.

The standalone index.html in Claude's ZIP is only a demo; keep the repository's full multi-section root page.
