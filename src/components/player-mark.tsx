import { cn } from "cn";
import type { Player } from "@/lib/game-rules";

const SVG_PROPS = {
  viewBox: "0 0 64 64",
  fill: "none",
  "aria-hidden": true,
  className: "size-11 sm:size-13",
} as const;

const X_GLYPH = (
  <svg {...SVG_PROPS}>
    <path
      d="M16 16L48 48M48 16L16 48"
      stroke="currentColor"
      strokeWidth="9"
      strokeLinecap="round"
    />
  </svg>
);

const O_GLYPH = (
  <svg {...SVG_PROPS}>
    <circle cx="32" cy="32" r="19" stroke="currentColor" strokeWidth="9" />
  </svg>
);

export function PlayerMark({ player }: { player: Player }) {
  return (
    <span
      className={cn(
        "mark-enter inline-flex items-center justify-center",
        player === "X" ? "text-player-x" : "text-player-o",
      )}
    >
      {player === "X" ? X_GLYPH : O_GLYPH}
    </span>
  );
}
