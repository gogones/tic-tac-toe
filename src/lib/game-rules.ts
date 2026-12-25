export type Player = "X" | "O";
export type CellValue = Player | null;
export type Board = readonly CellValue[];
export type WinningLine = readonly [number, number, number];

export type GameOutcome =
  | { status: "playing" }
  | { status: "won"; winner: Player; winningLine: WinningLine }
  | { status: "draw" };

const WINNING_LINES: readonly WinningLine[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createEmptyBoard(): CellValue[] {
  return Array.from({ length: 9 }, () => null);
}

export function evaluateBoard(board: Board): GameOutcome {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    const mark = board[a];
    if (mark !== null && mark === board[b] && mark === board[c]) {
      return { status: "won", winner: mark, winningLine: line };
    }
  }

  if (board.every((cell) => cell !== null)) {
    return { status: "draw" };
  }

  return { status: "playing" };
}
