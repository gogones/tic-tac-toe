import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TicTacToeGame } from "./tic-tac-toe-game";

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
