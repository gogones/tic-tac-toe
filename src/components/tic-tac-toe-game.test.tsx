import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SCORE_STORAGE_KEY } from "@/lib/score-storage";
import { TicTacToeGame } from "./tic-tac-toe-game";

type Coordinate = [number, number];

const X_ROW_1_WIN: readonly Coordinate[] = [
  [1, 1], // X
  [2, 1], // O
  [1, 2], // X
  [2, 2], // O
  [1, 3], // X wins row 1
];

const O_ROW_2_WIN: readonly Coordinate[] = [
  [1, 1], // X
  [2, 1], // O
  [1, 2], // X
  [2, 2], // O
  [3, 3], // X
  [2, 3], // O wins row 2
];

const X_COL_1_WIN: readonly Coordinate[] = [
  [1, 1], // X
  [1, 2], // O
  [2, 1], // X
  [2, 2], // O
  [3, 1], // X wins col 1
];

const O_COL_2_WIN: readonly Coordinate[] = [
  [1, 1], // X
  [1, 2], // O
  [1, 3], // X
  [2, 2], // O
  [3, 1], // X
  [3, 2], // O wins col 2
];

const X_MAIN_DIAG_WIN: readonly Coordinate[] = [
  [1, 1], // X
  [1, 2], // O
  [2, 2], // X
  [1, 3], // O
  [3, 3], // X wins main diagonal
];

const O_MAIN_DIAG_WIN: readonly Coordinate[] = [
  [1, 2], // X
  [1, 1], // O
  [1, 3], // X
  [2, 2], // O
  [2, 1], // X
  [3, 3], // O wins main diagonal
];

const X_ANTI_DIAG_WIN: readonly Coordinate[] = [
  [1, 3], // X
  [1, 1], // O
  [2, 2], // X
  [1, 2], // O
  [3, 1], // X wins anti-diagonal
];

const O_ANTI_DIAG_WIN: readonly Coordinate[] = [
  [1, 1], // X
  [1, 3], // O
  [1, 2], // X
  [2, 2], // O
  [3, 3], // X
  [3, 1], // O wins anti-diagonal
];

// Final board:
// X O X
// X X O
// O X O
const DRAW_GAME: readonly Coordinate[] = [
  [1, 1], // X
  [1, 2], // O
  [1, 3], // X
  [2, 3], // O
  [2, 1], // X
  [3, 1], // O
  [2, 2], // X
  [3, 3], // O
  [3, 2], // X
];

beforeEach(() => {
  window.localStorage.clear();
});

function getCell(row: number, col: number) {
  return screen.getByRole("button", {
    name: new RegExp(`^Row ${row}, Column ${col},`, "i"),
  });
}

function getScoreCard(label: string) {
  const scoreboard = screen.getByRole("region", { name: /scoreboard/i });
  const item = within(scoreboard).getByText(label).closest("[data-score-item]");
  if (!item) {
    throw new Error(`Missing scoreboard item for ${label}`);
  }
  return item;
}

async function playMoves(
  user: ReturnType<typeof userEvent.setup>,
  moves: readonly Coordinate[],
) {
  for (const [row, col] of moves) {
    await user.click(getCell(row, col));
  }
}

describe("TicTacToeGame — Ticket 01: playable board and turns", () => {
  it("renders 9 empty cells, X's turn indicator, 0/0/0 scoreboard, and action controls", () => {
    render(<TicTacToeGame />);

    for (let row = 1; row <= 3; row += 1) {
      for (let col = 1; col <= 3; col += 1) {
        expect(getCell(row, col)).toHaveAccessibleName(
          `Row ${row}, Column ${col}, empty`,
        );
      }
    }

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent(/player x/i);

    expect(getScoreCard("X wins")).toHaveTextContent("0");
    expect(getScoreCard("O wins")).toHaveTextContent("0");
    expect(getScoreCard("Draws")).toHaveTextContent("0");

    expect(screen.getByRole("button", { name: /^new game$/i })).toBeVisible();
    expect(
      screen.getByRole("button", { name: /^reset scores$/i }),
    ).toBeVisible();
  });

  it("alternates placing X and O marks when empty cells are clicked", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await user.click(getCell(1, 1));
    expect(getCell(1, 1)).toHaveAccessibleName("Row 1, Column 1, X");
    expect(screen.getByRole("status")).toHaveTextContent(/player o/i);

    await user.click(getCell(2, 2));
    expect(getCell(2, 2)).toHaveAccessibleName("Row 2, Column 2, O");
    expect(screen.getByRole("status")).toHaveTextContent(/player x/i);

    await user.click(getCell(1, 2));
    expect(getCell(1, 2)).toHaveAccessibleName("Row 1, Column 2, X");
    expect(screen.getByRole("status")).toHaveTextContent(/player o/i);
  });

  it("handles two synchronous clicks without dropping the first move", () => {
    render(<TicTacToeGame />);

    fireEvent.click(getCell(1, 1));
    fireEvent.click(getCell(1, 2));

    expect(getCell(1, 1)).toHaveAccessibleName("Row 1, Column 1, X");
    expect(getCell(1, 2)).toHaveAccessibleName("Row 1, Column 2, O");
    expect(screen.getByRole("status")).toHaveTextContent(/player x/i);
  });

  it("ignores clicks on occupied cells and preserves the active turn", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await user.click(getCell(1, 1));
    expect(screen.getByRole("status")).toHaveTextContent(/player o/i);

    await user.click(getCell(1, 1));
    expect(getCell(1, 1)).toHaveAccessibleName("Row 1, Column 1, X");
    expect(getCell(1, 1)).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("status")).toHaveTextContent(/player o/i);
  });

  it("supports keyboard activation with Enter and Space", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    getCell(1, 1).focus();
    await user.keyboard("{Enter}");
    expect(getCell(1, 1)).toHaveAccessibleName("Row 1, Column 1, X");

    getCell(1, 2).focus();
    await user.keyboard(" ");
    expect(getCell(1, 2)).toHaveAccessibleName("Row 1, Column 2, O");
  });
});

describe("TicTacToeGame — Ticket 02: win and draw detection", () => {
  it.each([
    {
      label: "horizontal win for X",
      moves: X_ROW_1_WIN,
      winner: /player x wins/i,
      line: [
        [1, 1],
        [1, 2],
        [1, 3],
      ] as readonly Coordinate[],
    },
    {
      label: "horizontal win for O",
      moves: O_ROW_2_WIN,
      winner: /player o wins/i,
      line: [
        [2, 1],
        [2, 2],
        [2, 3],
      ] as readonly Coordinate[],
    },
    {
      label: "vertical win for X",
      moves: X_COL_1_WIN,
      winner: /player x wins/i,
      line: [
        [1, 1],
        [2, 1],
        [3, 1],
      ] as readonly Coordinate[],
    },
    {
      label: "vertical win for O",
      moves: O_COL_2_WIN,
      winner: /player o wins/i,
      line: [
        [1, 2],
        [2, 2],
        [3, 2],
      ] as readonly Coordinate[],
    },
    {
      label: "main diagonal win for X",
      moves: X_MAIN_DIAG_WIN,
      winner: /player x wins/i,
      line: [
        [1, 1],
        [2, 2],
        [3, 3],
      ] as readonly Coordinate[],
    },
    {
      label: "main diagonal win for O",
      moves: O_MAIN_DIAG_WIN,
      winner: /player o wins/i,
      line: [
        [1, 1],
        [2, 2],
        [3, 3],
      ] as readonly Coordinate[],
    },
    {
      label: "anti-diagonal win for X",
      moves: X_ANTI_DIAG_WIN,
      winner: /player x wins/i,
      line: [
        [1, 3],
        [2, 2],
        [3, 1],
      ] as readonly Coordinate[],
    },
    {
      label: "anti-diagonal win for O",
      moves: O_ANTI_DIAG_WIN,
      winner: /player o wins/i,
      line: [
        [1, 3],
        [2, 2],
        [3, 1],
      ] as readonly Coordinate[],
    },
  ])("detects a $label and highlights its 3 cells", async ({
    moves,
    winner,
    line,
  }) => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, moves);

    expect(screen.getByRole("status")).toHaveTextContent(winner);
    const winningKeys = new Set(line.map(([r, c]) => `${r},${c}`));
    for (let row = 1; row <= 3; row += 1) {
      for (let col = 1; col <= 3; col += 1) {
        if (winningKeys.has(`${row},${col}`)) {
          expect(getCell(row, col)).toHaveAttribute("data-winning", "true");
        } else {
          expect(getCell(row, col)).not.toHaveAttribute("data-winning", "true");
        }
        expect(getCell(row, col)).toHaveAttribute("aria-disabled", "true");
      }
    }
  });

  it("locks remaining empty cells after a win", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, X_ROW_1_WIN);
    await user.click(getCell(3, 3));

    expect(getCell(3, 3)).toHaveAccessibleName("Row 3, Column 3, empty");
    expect(screen.getByRole("status")).toHaveTextContent(/player x wins/i);
  });

  it("detects a draw when all 9 cells are filled with no winner", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, DRAW_GAME);

    expect(screen.getByRole("status")).toHaveTextContent(/draw/i);
    for (let row = 1; row <= 3; row += 1) {
      for (let col = 1; col <= 3; col += 1) {
        expect(getCell(row, col)).not.toHaveAttribute("data-winning", "true");
        expect(getCell(row, col)).toHaveAttribute("aria-disabled", "true");
      }
    }
  });
});

describe("TicTacToeGame — Ticket 03: New Game reset", () => {
  it("resets an in-progress board, returns turn to Player X, and preserves scores", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, X_ROW_1_WIN);
    await user.click(screen.getByRole("button", { name: /^new game$/i }));

    await playMoves(user, [[1, 1]]);
    expect(screen.getByRole("status")).toHaveTextContent(/player o/i);

    await user.click(screen.getByRole("button", { name: /^new game$/i }));

    expect(screen.getByRole("status")).toHaveTextContent(/player x/i);
    expect(getCell(1, 1)).toHaveAccessibleName("Row 1, Column 1, empty");
    expect(getCell(1, 1)).not.toHaveAttribute("aria-disabled", "true");
    expect(getScoreCard("X wins")).toHaveTextContent("1");
  });

  it("clears a won game, removes winning highlights, and lets play resume", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, X_ROW_1_WIN);
    expect(screen.getByRole("status")).toHaveTextContent(/player x wins/i);

    await user.click(screen.getByRole("button", { name: /^new game$/i }));

    expect(screen.getByRole("status")).toHaveTextContent(/player x/i);
    for (let row = 1; row <= 3; row += 1) {
      for (let col = 1; col <= 3; col += 1) {
        expect(getCell(row, col)).toHaveAccessibleName(
          `Row ${row}, Column ${col}, empty`,
        );
        expect(getCell(row, col)).not.toHaveAttribute("data-winning", "true");
        expect(getCell(row, col)).not.toHaveAttribute("aria-disabled", "true");
      }
    }

    await user.click(getCell(2, 2));
    expect(getCell(2, 2)).toHaveAccessibleName("Row 2, Column 2, X");
    expect(getScoreCard("X wins")).toHaveTextContent("1");
  });

  it("clears a drawn game, unlocks all cells, and preserves scores", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, DRAW_GAME);
    expect(screen.getByRole("status")).toHaveTextContent(/draw/i);
    expect(getScoreCard("Draws")).toHaveTextContent("1");

    await user.click(screen.getByRole("button", { name: /^new game$/i }));

    expect(screen.getByRole("status")).toHaveTextContent(/player x/i);
    expect(getCell(1, 1)).toHaveAccessibleName("Row 1, Column 1, empty");
    expect(getCell(1, 1)).not.toHaveAttribute("aria-disabled", "true");
    expect(getScoreCard("Draws")).toHaveTextContent("1");
  });
});

describe("TicTacToeGame — Ticket 04: scoreboard and persistence", () => {
  it("increments scores once per round and preserves them across New Game", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, X_ROW_1_WIN);
    await user.click(getCell(3, 3));
    await user.click(getCell(1, 1));
    expect(getScoreCard("X wins")).toHaveTextContent("1");
    expect(getScoreCard("O wins")).toHaveTextContent("0");
    expect(getScoreCard("Draws")).toHaveTextContent("0");

    await user.click(screen.getByRole("button", { name: /^new game$/i }));
    await playMoves(user, O_COL_2_WIN);
    expect(getScoreCard("X wins")).toHaveTextContent("1");
    expect(getScoreCard("O wins")).toHaveTextContent("1");
    expect(getScoreCard("Draws")).toHaveTextContent("0");

    await user.click(screen.getByRole("button", { name: /^new game$/i }));
    await playMoves(user, DRAW_GAME);
    expect(getScoreCard("X wins")).toHaveTextContent("1");
    expect(getScoreCard("O wins")).toHaveTextContent("1");
    expect(getScoreCard("Draws")).toHaveTextContent("1");
  });

  it("persists scores across unmount and remount while resetting the board fresh", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<TicTacToeGame />);

    await playMoves(user, X_ROW_1_WIN);
    expect(getScoreCard("X wins")).toHaveTextContent("1");
    unmount();

    render(<TicTacToeGame />);
    expect(getScoreCard("X wins")).toHaveTextContent("1");
    expect(getScoreCard("O wins")).toHaveTextContent("0");
    expect(getScoreCard("Draws")).toHaveTextContent("0");
    expect(getCell(1, 1)).toHaveAccessibleName("Row 1, Column 1, empty");
    expect(screen.getByRole("status")).toHaveTextContent(/player x/i);
  });

  it("Reset Scores zeroes counts and storage without clearing an active board", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<TicTacToeGame />);

    await playMoves(user, X_ROW_1_WIN);
    await user.click(screen.getByRole("button", { name: /^new game$/i }));
    await playMoves(user, [[2, 2]]);
    expect(screen.getByRole("status")).toHaveTextContent(/player o/i);
    expect(getScoreCard("X wins")).toHaveTextContent("1");

    await user.click(screen.getByRole("button", { name: /^reset scores$/i }));

    expect(getScoreCard("X wins")).toHaveTextContent("0");
    expect(getScoreCard("O wins")).toHaveTextContent("0");
    expect(getScoreCard("Draws")).toHaveTextContent("0");
    expect(getCell(2, 2)).toHaveAccessibleName("Row 2, Column 2, X");
    expect(screen.getByRole("status")).toHaveTextContent(/player o/i);

    unmount();
    render(<TicTacToeGame />);
    expect(getScoreCard("X wins")).toHaveTextContent("0");
  });

  it("Reset Scores leaves a completed won or drawn board intact", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, X_ROW_1_WIN);
    await user.click(screen.getByRole("button", { name: /^reset scores$/i }));
    expect(getScoreCard("X wins")).toHaveTextContent("0");
    expect(screen.getByRole("status")).toHaveTextContent(/player x wins/i);
    expect(getCell(1, 1)).toHaveAttribute("data-winning", "true");

    await user.click(screen.getByRole("button", { name: /^new game$/i }));
    await playMoves(user, DRAW_GAME);
    await user.click(screen.getByRole("button", { name: /^reset scores$/i }));
    expect(getScoreCard("Draws")).toHaveTextContent("0");
    expect(screen.getByRole("status")).toHaveTextContent(/draw/i);
    expect(getCell(3, 2)).toHaveAccessibleName("Row 3, Column 2, X");
  });

  it("falls back safely to zeroes when localStorage contains corrupt JSON or invalid shapes", () => {
    window.localStorage.setItem(SCORE_STORAGE_KEY, "{bad-json");
    const { unmount } = render(<TicTacToeGame />);
    expect(getScoreCard("X wins")).toHaveTextContent("0");
    expect(getScoreCard("O wins")).toHaveTextContent("0");
    expect(getScoreCard("Draws")).toHaveTextContent("0");
    unmount();

    window.localStorage.setItem(
      SCORE_STORAGE_KEY,
      JSON.stringify({ xWins: -2, oWins: "3", draws: 1.5 }),
    );
    render(<TicTacToeGame />);
    expect(getScoreCard("X wins")).toHaveTextContent("0");
    expect(getScoreCard("O wins")).toHaveTextContent("0");
    expect(getScoreCard("Draws")).toHaveTextContent("0");
  });

  it("works gracefully when both localStorage reads and writes throw", async () => {
    const getSpy = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("storage unavailable");
      });
    const setSpy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("storage full");
      });

    try {
      const user = userEvent.setup();
      render(<TicTacToeGame />);

      expect(getScoreCard("X wins")).toHaveTextContent("0");
      await playMoves(user, X_ROW_1_WIN);
      expect(getScoreCard("X wins")).toHaveTextContent("1");
    } finally {
      getSpy.mockRestore();
      setSpy.mockRestore();
    }
  });

  it("keeps updated scores when localStorage.getItem throws but setItem succeeds", async () => {
    const getSpy = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("read blocked");
      });

    try {
      const user = userEvent.setup();
      render(<TicTacToeGame />);

      await playMoves(user, X_ROW_1_WIN);
      expect(getScoreCard("X wins")).toHaveTextContent("1");
    } finally {
      getSpy.mockRestore();
    }
  });
});
