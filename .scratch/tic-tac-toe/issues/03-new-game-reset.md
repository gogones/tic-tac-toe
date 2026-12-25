# 03: New Game reset control

**What to build:** Add a prominent **New Game** button that clears all marks from the board, clears any win/draw announcement and winning-line highlight, unlocks all 9 cells, and resets the active turn back to Player X. It works mid-game as well as after a win or draw.

**Blocked by:** 02: Win and draw detection with winning-line highlight.

**Status:** ready-for-agent

- [ ] **New Game** button is visible and keyboard-accessible during play, after a win, and after a draw.
- [ ] Activating **New Game** clears all 9 cells, removes any winning-line highlight, restores turn indicator to Player X, and allows play to continue normally.
- [ ] Behavior tests cover resetting mid-game, after a win, and after a draw.
- [ ] `npm run lint`, `npx tsc --noEmit`, and `npm test` pass.
