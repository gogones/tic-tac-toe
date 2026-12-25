"use client";

import { useRef, useState, useSyncExternalStore } from "react";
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

type GameState = {
  board: CellValue[];
  currentPlayer: Player;
};

type ScoreItemConfig = {
  key: keyof Scores;
  id: string;
  label: string;
  containerClass: string;
  labelClass: string;
  valueClass: string;
};

const SCORE_ITEMS: readonly ScoreItemConfig[] = [
  {
    key: "xWins",
    id: "x",
    label: "X wins",
    containerClass: "bg-player-x-soft",
    labelClass: "text-player-x",
    valueClass: "text-player-x",
  },
  {
    key: "draws",
    id: "draws",
    label: "Draws",
    containerClass: "bg-muted/70",
    labelClass: "text-muted-foreground",
    valueClass: "text-foreground",
  },
  {
    key: "oWins",
    id: "o",
    label: "O wins",
    containerClass: "bg-player-o-soft",
    labelClass: "text-player-o",
    valueClass: "text-player-o",
  },
];

function createInitialGame(): GameState {
  return { board: createEmptyBoard(), currentPlayer: "X" };
}

function getCellLabel(index: number, value: CellValue): string {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  return `Row ${row}, Column ${col}, ${value ?? "empty"}`;
}

export function TicTacToeGame() {
  const [game, setGame] = useState<GameState>(createInitialGame);
  const gameRef = useRef<GameState>(game);
  const scores = useSyncExternalStore(
    subscribeScores,
    readScoresSnapshot,
    getServerScoresSnapshot,
  );

  const outcome = evaluateBoard(game.board);
  const gameOver = outcome.status !== "playing";

  function handleCellClick(index: number) {
    const current = gameRef.current;
    if (
      current.board[index] !== null ||
      evaluateBoard(current.board).status !== "playing"
    ) {
      return;
    }

    const nextBoard = [...current.board];
    nextBoard[index] = current.currentPlayer;
    const nextOutcome = evaluateBoard(nextBoard);
    const nextGame: GameState = {
      board: nextBoard,
      currentPlayer:
        nextOutcome.status === "playing"
          ? current.currentPlayer === "X"
            ? "O"
            : "X"
          : current.currentPlayer,
    };

    gameRef.current = nextGame;
    setGame(nextGame);

    if (nextOutcome.status === "won") {
      const latestScores = readScoresSnapshot();
      writeScores(
        nextOutcome.winner === "X"
          ? { ...latestScores, xWins: latestScores.xWins + 1 }
          : { ...latestScores, oWins: latestScores.oWins + 1 },
      );
      return;
    }

    if (nextOutcome.status === "draw") {
      const latestScores = readScoresSnapshot();
      writeScores({ ...latestScores, draws: latestScores.draws + 1 });
    }
  }

  function handleNewGame() {
    const fresh = createInitialGame();
    gameRef.current = fresh;
    setGame(fresh);
  }

  function handleResetScores() {
    writeScores(ZERO_SCORES);
  }

  const winningSet =
    outcome.status === "won" ? new Set(outcome.winningLine) : null;

  return (
    <Card className="w-full max-w-[400px] shadow-sm">
      <CardHeader className="items-center text-center">
        <CardTitle>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Tic-Tac-Toe
          </h1>
        </CardTitle>
        <CardDescription>Two-player local match</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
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
                    game.currentPlayer === "X" ? "bg-player-x" : "bg-player-o",
                  )}
                />
                Player {game.currentPlayer}
              </Badge>
            </>
          )}
        </div>

        <div
          role="group"
          aria-label="Tic-Tac-Toe board"
          className="grid grid-cols-3 gap-2.5 sm:gap-3"
        >
          {game.board.map((cell, index) => {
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
          {SCORE_ITEMS.map((item) => (
            <div
              key={item.key}
              data-score-item={item.id}
              className={cn(
                "flex flex-col gap-0.5 rounded-lg px-3 py-2",
                item.containerClass,
              )}
            >
              <span className={cn("text-xs font-medium", item.labelClass)}>
                {item.label}
              </span>
              <span
                className={cn(
                  "font-mono text-xl font-semibold tabular-nums",
                  item.valueClass,
                )}
              >
                {scores[item.key]}
              </span>
            </div>
          ))}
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
