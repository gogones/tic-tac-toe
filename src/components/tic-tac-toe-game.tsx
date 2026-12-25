"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type CellValue,
  createEmptyBoard,
  evaluateBoard,
  type Player,
} from "@/lib/game-rules";
import { PlayerMark } from "./player-mark";

function getCellLabel(index: number, value: CellValue): string {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  return `Row ${row}, Column ${col}, ${value ?? "empty"}`;
}

export function TicTacToeGame() {
  const [board, setBoard] = useState<CellValue[]>(createEmptyBoard);
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");

  const outcome = evaluateBoard(board);
  const gameOver = outcome.status !== "playing";

  function handleCellClick(index: number) {
    if (board[index] !== null || gameOver) {
      return;
    }

    const nextBoard = [...board];
    nextBoard[index] = currentPlayer;
    setBoard(nextBoard);
    setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
  }

  function handleNewGame() {
    setBoard(createEmptyBoard());
    setCurrentPlayer("X");
  }

  const winningSet =
    outcome.status === "won" ? new Set(outcome.winningLine) : null;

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
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium",
            outcome.status === "won"
              ? "bg-win-surface text-foreground ring-1 ring-win-ring"
              : "bg-muted/60",
          )}
        >
          {outcome.status === "won" ? (
            <>
              <span>Player {outcome.winner} wins!</span>
            </>
          ) : outcome.status === "draw" ? (
            <span>It&apos;s a draw!</span>
          ) : (
            <>
              <span>Turn: </span>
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
            </>
          )}
        </div>

        <div
          role="group"
          aria-label="Tic-Tac-Toe board"
          className="grid grid-cols-3 gap-2.5 sm:gap-3"
        >
          {board.map((cell, index) => {
            const isWinning = winningSet?.has(index) ?? false;
            const locked = cell !== null || gameOver;
            return (
              <button
                key={index}
                type="button"
                aria-label={getCellLabel(index, cell)}
                aria-disabled={locked ? "true" : undefined}
                data-winning={isWinning ? "true" : undefined}
                onClick={() => handleCellClick(index)}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-xl border bg-card shadow-xs transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                  isWinning
                    ? "border-win-ring bg-win-surface ring-2 ring-win-ring"
                    : "border-border",
                  locked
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

      <CardFooter className="justify-center">
        <Button type="button" onClick={handleNewGame} size="lg" className="w-full sm:w-auto">
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          New Game
        </Button>
      </CardFooter>
    </Card>
  );
}
