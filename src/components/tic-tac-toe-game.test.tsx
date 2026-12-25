import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TicTacToeGame } from "./tic-tac-toe-game";

beforeEach(() => {
  window.localStorage.clear();
});

function getCell(row: number, col: number) {
  return screen.getByRole("button", {
    name: new RegExp(`^Row ${row}, Column ${col},`, "i"),
  });
}

describe("TicTacToeGame — Ticket 01: playable board and turns", () => {
  it("renders a 3x3 grid of 9 empty labeled cells with Player X's turn announced politely", () => {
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

async function playMoves(
  user: ReturnType<typeof userEvent.setup>,
  moves: Array<[number, number]>,
) {
  for (const [row, col] of moves) {
    await user.click(getCell(row, col));
  }
}

describe("TicTacToeGame — Ticket 02: win and draw detection", () => {
  it("detects a horizontal win for X, highlights winning cells, and locks empty cells", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, [
      [1, 1], // X
      [2, 1], // O
      [1, 2], // X
      [2, 2], // O
      [1, 3], // X wins row 1
    ]);

    expect(screen.getByRole("status")).toHaveTextContent(/player x wins/i);

    for (const [row, col] of [
      [1, 1],
      [1, 2],
      [1, 3],
    ]) {
      expect(getCell(row, col)).toHaveAttribute("data-winning", "true");
    }
    expect(getCell(2, 1)).not.toHaveAttribute("data-winning", "true");
    expect(getCell(3, 3)).toHaveAttribute("aria-disabled", "true");

    await user.click(getCell(3, 3));
    expect(getCell(3, 3)).toHaveAccessibleName("Row 3, Column 3, empty");
    expect(screen.getByRole("status")).toHaveTextContent(/player x wins/i);
  });

  it("detects a vertical win for O and marks the winning column", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, [
      [1, 1], // X
      [1, 2], // O
      [1, 3], // X
      [2, 2], // O
      [3, 1], // X
      [3, 2], // O wins col 2
    ]);

    expect(screen.getByRole("status")).toHaveTextContent(/player o wins/i);
    for (const [row, col] of [
      [1, 2],
      [2, 2],
      [3, 2],
    ]) {
      expect(getCell(row, col)).toHaveAttribute("data-winning", "true");
    }
  });

  it("detects a main diagonal win for X", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, [
      [1, 1], // X
      [1, 2], // O
      [2, 2], // X
      [1, 3], // O
      [3, 3], // X wins diagonal
    ]);

    expect(screen.getByRole("status")).toHaveTextContent(/player x wins/i);
    for (const [row, col] of [
      [1, 1],
      [2, 2],
      [3, 3],
    ]) {
      expect(getCell(row, col)).toHaveAttribute("data-winning", "true");
    }
  });

  it("detects an anti-diagonal win for O", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, [
      [1, 1], // X
      [1, 3], // O
      [1, 2], // X
      [2, 2], // O
      [3, 3], // X
      [3, 1], // O wins anti-diagonal
    ]);

    expect(screen.getByRole("status")).toHaveTextContent(/player o wins/i);
    for (const [row, col] of [
      [1, 3],
      [2, 2],
      [3, 1],
    ]) {
      expect(getCell(row, col)).toHaveAttribute("data-winning", "true");
    }
  });

  it("detects a draw when all 9 cells are filled with no winner", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    // Final board:
    // X O X
    // X X O
    // O X O
    await playMoves(user, [
      [1, 1], // X
      [1, 2], // O
      [1, 3], // X
      [2, 3], // O
      [2, 1], // X
      [3, 1], // O
      [2, 2], // X
      [3, 3], // O
      [3, 2], // X
    ]);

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
  it("resets an in-progress board and returns the turn to Player X", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, [[1, 1]]);
    expect(screen.getByRole("status")).toHaveTextContent(/player o/i);

    await user.click(screen.getByRole("button", { name: /^new game$/i }));

    expect(screen.getByRole("status")).toHaveTextContent(/player x/i);
    expect(getCell(1, 1)).toHaveAccessibleName("Row 1, Column 1, empty");
    expect(getCell(1, 1)).not.toHaveAttribute("aria-disabled", "true");
  });

  it("clears a won game, removes winning highlights, and lets play resume", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, [
      [1, 1],
      [2, 1],
      [1, 2],
      [2, 2],
      [1, 3],
    ]);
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
  });

  it("clears a drawn game and unlocks all cells", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    await playMoves(user, [
      [1, 1],
      [1, 2],
      [1, 3],
      [2, 3],
      [2, 1],
      [3, 1],
      [2, 2],
      [3, 3],
      [3, 2],
    ]);
    expect(screen.getByRole("status")).toHaveTextContent(/draw/i);

    await user.click(screen.getByRole("button", { name: /^new game$/i }));

    expect(screen.getByRole("status")).toHaveTextContent(/player x/i);
    expect(getCell(1, 1)).toHaveAccessibleName("Row 1, Column 1, empty");
    expect(getCell(1, 1)).not.toHaveAttribute("aria-disabled", "true");
  });
});

function getScoreValue(label: string) {
  const scoreboard = screen.getByRole("region", { name: /scoreboard/i });
  const item = within(scoreboard).getByText(label).closest("[data-score-item]");
  if (!item) {
    throw new Error(`Missing scoreboard item for ${label}`);
  }
  return item;
}

describe("TicTacToeGame — Ticket 04: scoreboard and persistence", () => {
  it("starts with X wins, O wins, and Draws all at 0", () => {
    render(<TicTacToeGame />);

    expect(getScoreValue("X wins")).toHaveTextContent("0");
    expect(getScoreValue("O wins")).toHaveTextContent("0");
    expect(getScoreValue("Draws")).toHaveTextContent("0");
  });

  it("increments scores once per round and preserves them across New Game", async () => {
    const user = userEvent.setup();
    render(<TicTacToeGame />);

    // Round 1: X wins row 1
    await playMoves(user, [
      [1, 1],
      [2, 1],
      [1, 2],
      [2, 2],
      [1, 3],
    ]);
    // Extra clicks on locked cells must not double-count
    await user.click(getCell(3, 3));
    await user.click(getCell(1, 1));
    expect(getScoreValue("X wins")).toHaveTextContent("1");
    expect(getScoreValue("O wins")).toHaveTextContent("0");
    expect(getScoreValue("Draws")).toHaveTextContent("0");

    await user.click(screen.getByRole("button", { name: /^new game$/i }));
    expect(getScoreValue("X wins")).toHaveTextContent("1");

    // Round 2: O wins col 2
    await playMoves(user, [
      [1, 1],
      [1, 2],
      [1, 3],
      [2, 2],
      [3, 1],
      [3, 2],
    ]);
    expect(getScoreValue("X wins")).toHaveTextContent("1");
    expect(getScoreValue("O wins")).toHaveTextContent("1");
    expect(getScoreValue("Draws")).toHaveTextContent("0");

    await user.click(screen.getByRole("button", { name: /^new game$/i }));

    // Round 3: Draw
    await playMoves(user, [
      [1, 1],
      [1, 2],
      [1, 3],
      [2, 3],
      [2, 1],
      [3, 1],
      [2, 2],
      [3, 3],
      [3, 2],
    ]);
    expect(getScoreValue("X wins")).toHaveTextContent("1");
    expect(getScoreValue("O wins")).toHaveTextContent("1");
    expect(getScoreValue("Draws")).toHaveTextContent("1");
  });

  it("persists scores across unmount and remount while resetting the board fresh", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<TicTacToeGame />);

    await playMoves(user, [
      [1, 1],
      [2, 1],
      [1, 2],
      [2, 2],
      [1, 3],
    ]);
    expect(getScoreValue("X wins")).toHaveTextContent("1");
    unmount();

    render(<TicTacToeGame />);
    expect(getScoreValue("X wins")).toHaveTextContent("1");
    expect(getScoreValue("O wins")).toHaveTextContent("0");
    expect(getScoreValue("Draws")).toHaveTextContent("0");
    expect(getCell(1, 1)).toHaveAccessibleName("Row 1, Column 1, empty");
    expect(screen.getByRole("status")).toHaveTextContent(/player x/i);
  });

  it("Reset Scores zeroes counts and storage without clearing the active board or turn", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<TicTacToeGame />);

    await playMoves(user, [
      [1, 1],
      [2, 1],
      [1, 2],
      [2, 2],
      [1, 3],
    ]);
    await user.click(screen.getByRole("button", { name: /^new game$/i }));
    await playMoves(user, [[2, 2]]);
    expect(screen.getByRole("status")).toHaveTextContent(/player o/i);
    expect(getScoreValue("X wins")).toHaveTextContent("1");

    await user.click(screen.getByRole("button", { name: /^reset scores$/i }));

    expect(getScoreValue("X wins")).toHaveTextContent("0");
    expect(getScoreValue("O wins")).toHaveTextContent("0");
    expect(getScoreValue("Draws")).toHaveTextContent("0");
    expect(getCell(2, 2)).toHaveAccessibleName("Row 2, Column 2, X");
    expect(screen.getByRole("status")).toHaveTextContent(/player o/i);

    unmount();
    render(<TicTacToeGame />);
    expect(getScoreValue("X wins")).toHaveTextContent("0");
  });

  it("falls back safely to zeroes when localStorage contains corrupt JSON or invalid shapes", () => {
    window.localStorage.setItem("tic-tac-toe:scores:v1", "{bad-json");
    const { unmount } = render(<TicTacToeGame />);
    expect(getScoreValue("X wins")).toHaveTextContent("0");
    expect(getScoreValue("O wins")).toHaveTextContent("0");
    expect(getScoreValue("Draws")).toHaveTextContent("0");
    unmount();

    window.localStorage.setItem(
      "tic-tac-toe:scores:v1",
      JSON.stringify({ xWins: -2, oWins: "3", draws: 1.5 }),
    );
    render(<TicTacToeGame />);
    expect(getScoreValue("X wins")).toHaveTextContent("0");
    expect(getScoreValue("O wins")).toHaveTextContent("0");
    expect(getScoreValue("Draws")).toHaveTextContent("0");
  });

  it("works gracefully when localStorage throws", async () => {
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

      expect(getScoreValue("X wins")).toHaveTextContent("0");
      await playMoves(user, [
        [1, 1],
        [2, 1],
        [1, 2],
        [2, 2],
        [1, 3],
      ]);
      expect(getScoreValue("X wins")).toHaveTextContent("1");
    } finally {
      getSpy.mockRestore();
      setSpy.mockRestore();
    }
  });
});
