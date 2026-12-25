import { TicTacToeGame } from "@/components/tic-tac-toe-game";

export default function Home() {
  return (
    <main className="game-backdrop flex min-h-full flex-1 flex-col items-center justify-center bg-background px-4 py-8 sm:py-12">
      <TicTacToeGame />
    </main>
  );
}
