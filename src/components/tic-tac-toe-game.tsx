"use client";

import { useState } from "react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlayerMark, type Player } from "./player-mark";

type CellValue = Player | null;

const INITIAL_BOARD: readonly CellValue[] = Array.from(
  { length: 9 },
  () => null,
);

function getCellLabel(index: number, value: CellValue): string {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  return `Row ${row}, Column ${col}, ${value ?? "empty"}`;
}

export function TicTacToeGame() {
  const [board, setBoard] = useState<CellValue[]>(() => [...INITIAL_BOARD]);
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");

  function handleCellClick(index: number) {
    if (board[index] !== null) {
      return;
    }

    const nextBoard = [...board];
    nextBoard[index] = currentPlayer;
    setBoard(nextBoard);
    setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
  }

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="items-center text-center">
        <CardTitle>
          <h1 className="text-2xl font-semibold tracking-tight">Tic-Tac-Toe</h1>
        </CardTitle>
        <CardDescription>Two-player local match</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="flex items-center justify-center gap-2 rounded-lg bg-muted/60 px-4 py-2.5 text-sm font-medium"
        >
          <span>Turn:</span>
          <Badge
            variant="secondary"
            className={cn(
              currentPlayer === "X"
                ? "bg-player-x-soft text-player-x"
                : "bg-player-o-soft text-player-o",
            )}
          >
            Player {currentPlayer}
          </Badge>
        </div>

        <div
          role="group"
          aria-label="Tic-Tac-Toe board"
          className="grid grid-cols-3 gap-2.5 sm:gap-3"
        >
          {board.map((cell, index) => {
            const occupied = cell !== null;
            return (
              <button
                key={index}
                type="button"
                aria-label={getCellLabel(index, cell)}
                aria-disabled={occupied ? "true" : undefined}
                onClick={() => handleCellClick(index)}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-xl border border-border bg-card shadow-xs transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                  occupied
                    ? "cursor-default"
                    : "cursor-pointer hover:bg-muted/70 active:scale-[0.98]",
                )}
              >
                {cell ? <PlayerMark player={cell} /> : null}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
