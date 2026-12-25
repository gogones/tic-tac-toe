# 02: Win and draw detection with winning-line highlight

**What to build:** Detect all 8 winning three-in-a-row lines (rows, columns, diagonals) for both X and O as well as full-board draws. Announce the winner or draw in the live status region, highlight the three winning cells visually, and prevent any further moves on remaining empty cells once the round has ended.

**Blocked by:** 01: Playable 3x3 board with alternating turns.

**Status:** ready-for-agent

- [ ] Horizontal, vertical, and diagonal wins are detected accurately for both X and O and announced clearly in the status region.
- [ ] The three winning cells receive a distinct visual winning-line highlight (and an observable state attribute such as `data-winning="true"`).
- [ ] Filling all 9 cells with no winner announces a draw.
- [ ] Once a game is won or drawn, remaining empty cells cannot be played and the board remains locked.
- [ ] Behavior tests cover row/column/diagonal wins for both players, draw detection, winning-line marking, and post-game click lock.
- [ ] `npm run lint`, `npx tsc --noEmit`, and `npm test` pass.
