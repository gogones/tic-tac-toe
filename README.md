# Tic-Tac-Toe

A crisp, modern, accessible two-player **Tic-Tac-Toe** web app built with **Next.js (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **shadcn/ui**.

## Features

- **Two-player turn-based play** on a responsive 3×3 grid with custom animated inline SVG marks for **X** and **O**
- **Active-turn indicator** announced politely via `aria-live="polite"`
- **Win & draw detection** across all 8 winning lines, with a distinct winning-cell highlight and automatic post-game board lock
- **New Game** button to clear the board and restart cleanly with Player X (works mid-game and after a win or draw)
- **Persistent scoreboard** tracking **X wins**, **O wins**, and **Draws** in `localStorage` (hydration-safe via `useSyncExternalStore`, with graceful fallback when storage is unavailable or corrupted)
- **Reset Scores** button that clears match totals without wiping the active board
- **Accessibility & motion safety:** semantic `<button>` cells with row/column/state labels, keyboard play (Tab, Enter, Space), `aria-disabled` locked cells, and animations gated behind `prefers-reduced-motion: no-preference`

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack) + React 19
- **Language:** TypeScript (strict mode)
- **Styling & UI:** Tailwind CSS v4 + shadcn/ui (`Card`, `Button`, `Badge`, `Separator`) + `lucide-react`
- **Testing:** Vitest + React Testing Library + `@testing-library/user-event` (`jsdom`)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Verification Commands

```bash
npm test           # Run Vitest behavior test suite
npm run typecheck  # Generate Next.js route types and run tsc --noEmit
npm run lint       # Run ESLint
npm run build      # Build production bundle
```

## Project Workflow

Built iteratively using a spec-first, vertical-slice TDD workflow:

- Specification: [`.scratch/tic-tac-toe/spec.md`](.scratch/tic-tac-toe/spec.md)
- Tickets: [`.scratch/tic-tac-toe/issues/`](.scratch/tic-tac-toe/issues/)

## Screenshots

| Initial Board | Win Highlight & Scoreboard | Draw | Mobile |
| --- | --- | --- | --- |
| ![Initial board](docs/screenshots/01-initial.png) | ![Winning line highlight](docs/screenshots/03-win.png) | ![Draw game](docs/screenshots/04-draw.png) | ![Mobile layout](docs/screenshots/05-mobile.png) |

## Live Demo

- **Live URL:** _Pending Vercel production deploy (`vercel login` required — or import this repo at [vercel.com/new](https://vercel.com/new))_
