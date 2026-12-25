import { TicTacToeGame } from "@/components/tic-tac-toe-game";

export default function Home() {
  return (
    <main className="flex min-h-full flex-1 flex-col items-center justify-center bg-muted/30 px-4 py-10">
      <TicTacToeGame />
    </main>
  );
}
