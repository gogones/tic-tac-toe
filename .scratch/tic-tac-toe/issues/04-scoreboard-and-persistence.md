# 04: Scoreboard with localStorage persistence and Reset Scores

**What to build:** Display a scoreboard tracking **X wins**, **O wins**, and **Draws**. Increment the appropriate counter once when a round finishes, keep totals across **New Game** resets, and persist totals in `localStorage` across page reloads (while always starting the board fresh on reload and safely ignoring missing, unavailable, or malformed storage data). Add a separate **Reset Scores** button that zeroes all three counts and clears persisted scores without wiping the current board.

**Blocked by:** 03: New Game reset control.

**Status:** ready-for-agent

- [ ] Scoreboard clearly displays counts for X wins, O wins, and draws, starting at 0 each when no valid saved scores exist.
- [ ] Completing a round increments the corresponding counter exactly once, and clicking locked cells afterwards does not double-count.
- [ ] Clicking **New Game** preserves scoreboard counts across rounds.
- [ ] Scores persist across unmount/remount via `localStorage` with hydration-safe loading (no SSR mismatch) and graceful fallback for unavailable or corrupt JSON values.
- [ ] The board itself always resets fresh on page reload.
- [ ] Clicking **Reset Scores** sets all counts back to 0 and updates `localStorage` without clearing or changing the active board/turn.
- [ ] Behavior tests cover increments for X/O/draw, New Game preservation, Reset Scores isolation, persistence across remount, and corrupt/invalid `localStorage` fallback.
- [ ] `npm run lint`, `npx tsc --noEmit`, and `npm test` pass.
