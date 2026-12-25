# 01: Playable 3x3 board with alternating turns

**What to build:** Render the centered, crisp modern Tic-Tac-Toe game shell using shadcn/ui components with a 3×3 grid of interactive cells and custom animated SVG X and O marks. Show an active-turn indicator starting on X. Clicking or keyboard-activating an empty cell places the current player's mark and switches the turn; occupied cells ignore clicks. Establish the Vitest + React Testing Library test suite at the rendered game UI seam.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Page renders a 3×3 grid of 9 accessible `<button>` cells with clear row/column labels inside a clean shadcn/ui layout.
- [ ] Initial active-turn indicator reads Player X's turn via an `aria-live="polite"` status region.
- [ ] Clicking or activating (Enter/Space) an empty cell places a custom animated SVG X or O mark with distinct player colors and alternates the turn.
- [ ] Clicking an already occupied cell does nothing and keeps the current turn unchanged.
- [ ] Behavior tests at the rendered game UI seam pass for initial render, alternating turns, occupied-cell protection, and keyboard activation.
- [ ] `npm run lint`, `npx tsc --noEmit`, and `npm test` pass.
