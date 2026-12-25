"use client";

import { useState, useSyncExternalStore } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import {
  type CellValue,
  createEmptyBoard,
  evaluateBoard,
  type Player,
} from "@/lib/game-rules";
import {
  getServerScoresSnapshot,
  readScoresSnapshot,
  type Scores,
  subscribeScores,
  writeScores,
  ZERO_SCORES,
} from "@/lib/score-storage";
import { PlayerMark } from "./player-mark";

function getCellLabel(index: number, value: CellValue): string {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  return `Row ${row}, Column ${col}, ${value ?? "empty"}`;
}

export function TicTacToeGame() {
  const [board, setBoard] = useState<CellValue[]>(createEmptyBoard);
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");
  const [fallbackScores, setFallbackScores] = useState<Scores | null>(null);
  const storedScores = useSyncExternalStore(
    subscribeScores,
    readScoresSnapshot,
    getServerScoresSnapshot,
  );
  const scores = fallbackScores ?? storedScores;

  const outcome = evaluateBoard(board);
  const gameOver = outcome.status !== "playing";

  function persistScores(nextScores: Scores) {
    const persisted = writeScores(nextScores);
    setFallbackScores(persisted ? null : nextScores);
  }

  function handleCellClick(index: number) {
    if (board[index] !== null || gameOver) {
      return;
    }

    const nextBoard = [...board];
    nextBoard[index] = currentPlayer;
    const nextOutcome = evaluateBoard(nextBoard);
    setBoard(nextBoard);

    if (nextOutcome.status === "won") {
      const nextScores =
        nextOutcome.winner === "X"
          ? { ...scores, xWins: scores.xWins + 1 }
          : { ...scores, oWins: scores.oWins + 1 };
      persistScores(nextScores);
      return;
    }

    if (nextOutcome.status === "draw") {
      persistScores({ ...scores, draws: scores.draws + 1 });
      return;
    }

    setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
  }

  function handleNewGame() {
    setBoard(createEmptyBoard());
    setCurrentPlayer("X");
  }

  function handleResetScores() {
    persistScores(ZERO_SCORES);
  }

  const winningSet =
    outcome.status === "won" ? new Set(outcome.winningLine) : null;

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="items-center text-center">
        <CardTitle>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Tic-Tac-Toe
          </h1>
        </CardTitle>
        <CardDescription>Two-player local match</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={cn(
            "flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
            outcome.status === "won"
              ? "bg-win-surface text-foreground ring-1 ring-win-ring"
              : "bg-muted/60",
          )}
        >
          {outcome.status === "won" ? (
            <span>Player {outcome.winner} wins!</span>
          ) : outcome.status === "draw" ? (
            <span>It&apos;s a draw!</span>
          ) : (
            <>
              <span>Turn: </span>
              <Badge variant="outline">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2 rounded-full",
                    currentPlayer === "X" ? "bg-player-x" : "bg-player-o",
                  )}
                />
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
                    ? "win-cell-animate border-win-ring bg-win-surface ring-2 ring-win-ring"
                    : "border-border",
                  locked
                    ? "cursor-default"
                    : "cursor-pointer hover:bg-muted/70 motion-safe:active:scale-[0.98]",
                )}
              >
                {cell ? <PlayerMark player={cell} /> : null}
              </button>
            );
          })}
        </div>

        <Separator />

        <section
          aria-label="Scoreboard"
          className="grid grid-cols-3 gap-2 text-center"
        >
          <div
            data-score-item="x"
            className="flex flex-col gap-0.5 rounded-lg bg-player-x-soft px-3 py-2"
          >
            <span className="text-xs font-medium text-player-x">X wins</span>
            <span className="font-mono text-xl font-semibold tabular-nums text-player-x">
              {scores.xWins}
            </span>
          </div>
          <div
            data-score-item="draws"
            className="flex flex-col gap-0.5 rounded-lg bg-muted/70 px-3 py-2"
          >
            <span className="text-xs font-medium text-muted-foreground">
              Draws
            </span>
            <span className="font-mono text-xl font-semibold tabular-nums text-foreground">
              {scores.draws}
            </span>
          </div>
          <div
            data-score-item="o"
            className="flex flex-col gap-0.5 rounded-lg bg-player-o-soft px-3 py-2"
          >
            <span className="text-xs font-medium text-player-o">O wins</span>
            <span className="font-mono text-xl font-semibold tabular-nums text-player-o">
              {scores.oWins}
            </span>
          </div>
        </section>
      </CardContent>

      <CardFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
        <Button
          type="button"
          onClick={handleNewGame}
          size="lg"
          className="w-full sm:w-auto"
        >
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          New Game
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleResetScores}
          size="lg"
          className="w-full sm:w-auto"
        >
          <Trash2 data-icon="inline-start" aria-hidden="true" />
          Reset Scores
        </Button>
      </CardFooter>
    </Card>
  );
}
