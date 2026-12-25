# Tic-Tac-Toe React App — Specification

**Status:** ready-for-agent  
**Source brief:** https://tictactoe.capm.us/ (Semprove Inc. Test 1: Tic-Tac-Toe React App)

## Problem Statement

Hiring reviewers evaluating the Tic-Tac-Toe challenge need a live, public Next.js application where two local players can immediately play a complete game of Tic-Tac-Toe without confusion or bugs, see clear feedback on turns, wins, and draws, restart effortlessly, and appreciate thoughtful visual polish, accessibility, and code quality.

## Solution

A crisp, modern, responsive Next.js (App Router, React 19, TypeScript, Tailwind CSS, shadcn/ui) Tic-Tac-Toe web app featuring custom animated SVG X and O marks, a winning-line highlight, an active-turn indicator, a persistent scoreboard with a separate Reset Scores control, full keyboard accessibility, and automated behavior tests at the rendered UI seam.

## User Stories

1. As a player, I want to see a clear 3×3 game board as soon as the page loads, so that I can start playing immediately without setup.
2. As a player, I want to see whose turn it is before making a move, so that both players stay synchronized.
3. As Player X, I want to click or activate an empty cell to place a distinct X mark, so that my move is clearly recorded.
4. As Player O, I want the turn to switch to me automatically after X plays, so that two players can alternate seamlessly.
5. As a player, I want clicking or activating an already occupied cell to have no effect, so that I cannot overwrite a mark or lose my turn.
6. As a player, I want custom animated SVG marks with distinct colors for X and O, so that the game feels modern, crisp, and visually distinguishable at a glance.
7. As a player, I want the game to detect horizontal, vertical, and diagonal three-in-a-row wins for both X and O, so that victories are announced accurately.
8. As a player, I want the three winning cells to be highlighted visually when a player wins, so that I can immediately see how the game was won.
9. As a player, I want the game to detect when all nine cells are filled with no winner and declare a draw, so that tied rounds end clearly.
10. As a player, I want remaining empty cells to ignore moves after a win or draw, so that the final board state stays intact.
11. As a player, I want a **New Game** button available during and after a round, so that I can clear the board and start fresh at any time.
12. As a player, I want **New Game** to always reset the starting player to X, so that each round starts predictably.
13. As a player, I want a scoreboard showing X wins, O wins, and draws, so that we can track results across multiple rounds.
14. As a player, I want starting a **New Game** to preserve the scoreboard counts, so that our match totals continue accumulating.
15. As a player, I want a completed round to increment the corresponding scoreboard counter exactly once, so that scores stay accurate even if I click around after the game ends.
16. As a player, I want scoreboard counts to persist across page reloads in `localStorage`, while the board itself resets to a fresh game on reload, so that past match totals remain without restoring half-finished games.
17. As a player, I want the app to handle missing, unavailable, or corrupted `localStorage` data gracefully, so that the game never crashes on load.
18. As a player, I want a separate **Reset Scores** button that zeroes X wins, O wins, and draws (and clears persisted scores) without clearing the current board, so that I can reset the tally without losing an active round.
19. As a keyboard user, I want every board cell and control to be focusable and operable with Tab, Enter, and Space, with clear focus indicators, so that I can play without a mouse.
20. As a screen-reader user, I want each cell to announce its position and state (empty, X, or O) and game status changes to be announced politely, so that gameplay is accessible.
21. As a user with reduced-motion preferences enabled, I want animations to soften or disable automatically, so that the app remains comfortable to use.
22. As a mobile user, I want the board, status, scoreboard, and buttons to fit comfortably on narrow screens with generous touch targets and no horizontal overflow, so that I can play smoothly on a phone.
23. As a hiring reviewer, I want a public production Vercel URL, a public GitHub repository with a clear README, passing lint/typecheck/tests/build, and clean screenshots, so that I can evaluate both the live app and the engineering workflow.

## Implementation Decisions

- **Framework & UI library:** Next.js App Router with React 19, TypeScript, Tailwind CSS v4, and shadcn/ui components composed via semantic color tokens (`Card`, `Button`, `Badge`, `Separator`, etc.). Keep client interactivity isolated to the game component subtree so the root layout and page shell stay server-rendered where practical.
- **Game state & rules separation:** Represent game state explicitly with a 9-element board (`'X' | 'O' | null`), current player (`'X' | 'O'`), game outcome (`playing`, `won` with winner + 3-cell winning line, or `draw`), and scores (`xWins`, `oWins`, `draws`). Keep win/draw evaluation as a pure, cohesive helper with a single list of the 8 winning triples.
- **Custom SVG marks:** Render inline SVG marks for X and O (no external image/GIF network dependency) with smooth, lightweight CSS animations that respect `prefers-reduced-motion`. Pair distinct high-contrast colors with shape differences so marks remain readable for color-vision deficiency.
- **Score persistence:** Load persisted scores safely on the client after mount (to avoid Next.js SSR hydration mismatches), validate parsed shape/types (non-negative finite integers), fall back to `{ xWins: 0, oWins: 0, draws: 0 }` on errors or malformed payloads, and guard all `localStorage` reads/writes in `try/catch`. Store under a single versioned key. Always start the board empty on reload.
- **Button semantics:**
  - **New Game:** Clears the 9 cells, clears outcome/winning-line highlight, sets turn back to X, preserves scores.
  - **Reset Scores:** Resets X wins, O wins, and draws to 0 and updates `localStorage`, leaving the current board and turn untouched.
- **Accessibility:** Semantic `<button>` elements for all 9 board cells inside a labeled grid group, descriptive `aria-label` attributes (`Row 1, Column 1, empty` / `Row 1, Column 1, X`), `disabled` (or no-op + `aria-disabled`) on occupied cells and post-game empty cells, and an `aria-live="polite"` status region announcing current turn, winner, or draw.
- **Visual design:** Clean centered card layout with responsive square board cells (`aspect-square`), subtle elevation and hover states for playable cells, clear winning-line highlight treatment, active player indicator badge on the scoreboard/status header, and zero horizontal overflow on mobile viewports.

## Testing Decisions

- **What makes a good test:** Verify only observable user behavior through public UI boundaries (rendered roles, accessible labels, text content, button clicks, disabled states, and `localStorage` state across remounts). Never assert internal React state, CSS class names as implementation coupling, or duplicate the win-line algorithm inside tests. Use independent known-good board sequences and literal expected outcomes.
- **Primary seam:** The rendered game UI component via **Vitest + React Testing Library + `@testing-library/user-event`** in a `jsdom` environment.
- **Coverage at that seam:**
  - Initial board renders 9 empty cells, X's turn indicator, 0/0/0 scoreboard, New Game, and Reset Scores controls.
  - Alternating turns X → O → X; clicking an occupied cell leaves the board and turn unchanged.
  - Horizontal, vertical, and diagonal wins for both X and O display the correct winner message and visually flag the 3 winning cells (via semantic/data state or accessible attribute).
  - Full board without a winner displays draw status.
  - Clicking empty cells after a win or draw does nothing and does not alter scores.
  - **New Game** resets board, outcome, winning highlight, and turn to X while preserving scores (works mid-game, after win, and after draw).
  - Scoreboard increments X wins, O wins, and draws once per completed round across multiple games.
  - **Reset Scores** zeroes scores and updates `localStorage` without clearing an in-progress or completed board.
  - Score persistence survives unmount/remount, and missing or corrupt `localStorage` data falls back cleanly to zeroes.
  - Keyboard interaction (focus + Enter/Space) places marks as expected.
- **Static & build verification:** `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` must all pass cleanly.
- **Prior art:** Greenfield repository — establish test conventions in Ticket 01.

## Out of Scope

- AI / computer opponent (single-player mode)
- Online multiplayer, WebSockets, or backend database
- User authentication or player profiles
- Alternating the starting player between rounds
- Persisting an in-progress board across page reloads
- Move history, undo, or redo controls
- Sound effects

## Further Notes

- **Submission target:** `https://apply.capm.us` → choose `1) Tic-Tac-Toe`.
  - Required: public Vercel **production** URL (not preview URL), public GitHub repo URL, screenshots.
  - Optional: demo video, reviewer notes.
- **Embedded Loom video:** Check `https://www.loom.com/share/5c1fc7dfa1314619ad04265c7f5c5952` manually before submitting in case it mentions extra expectations not written in the Notion text.
- **Deployment gate:** Wait for code review pass and explicit user approval before creating/pushing a public GitHub repo or running `npx vercel --prod`.
