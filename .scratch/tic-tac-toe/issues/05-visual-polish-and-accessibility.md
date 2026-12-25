# 05: Visual polish, motion safety, responsive layout, and README

**What to build:** Polish the visual presentation and documentation so the live app feels finished and memorable: refined spacing/contrast/typography, smooth mark entrance and winning-line animations honoring `prefers-reduced-motion`, clean active-player badge styling, comfortable mobile/desktop responsive sizing with zero horizontal overflow, proper page title/metadata, and a concise reviewer-friendly README.

**Blocked by:** 04: Scoreboard with localStorage persistence and Reset Scores.

**Status:** ready-for-agent

- [ ] Mark entrance and winning-line highlight animations are smooth and respect `prefers-reduced-motion: reduce`.
- [ ] Layout fits comfortably on both mobile (~375px width) and desktop viewports with square cells, generous touch targets, and no horizontal overflow.
- [ ] Page metadata (`title`, `description`) reflects the Tic-Tac-Toe app instead of the default Next.js boilerplate.
- [ ] `README.md` clearly covers features, tech stack, local development, testing commands, and links placeholder/section for live URL & screenshots.
- [ ] Existing tests, `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass.
