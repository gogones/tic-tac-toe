# 06: Review, production deploy, and submission assets

**What to build:** Run full verification and two-axis `/code-review` against the baseline commit, fix any findings, verify the running app visually in a browser (including capturing screenshots for the submission form), and — once approved by the user — push to a public GitHub repo and deploy a public production URL on Vercel (`npx vercel --prod`).

**Blocked by:** 05: Visual polish, motion safety, responsive layout, and README.

**Status:** ready-for-agent

- [ ] Full check suite passes: `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build`.
- [ ] `/code-review` (Standards + Spec) completed against the baseline commit and any issues resolved and committed.
- [ ] Screenshots captured showing initial state, active mid-game, winning state (with highlight), draw state, and mobile view.
- [ ] With explicit user approval: public GitHub repository created and pushed, and public Vercel **production** URL deployed and smoke-tested live.
- [ ] Submission checklist prepared for `https://apply.capm.us` (`1) Tic-Tac-Toe`).
