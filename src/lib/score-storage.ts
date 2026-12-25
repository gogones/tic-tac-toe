export type Scores = Readonly<{
  xWins: number;
  oWins: number;
  draws: number;
}>;

export const SCORE_STORAGE_KEY = "tic-tac-toe:scores:v1";

export const ZERO_SCORES: Scores = {
  xWins: 0,
  oWins: 0,
  draws: 0,
};

type ScoreCache =
  | { initialized: false }
  | { initialized: true; raw: string | null; scores: Scores };

type StorageFallback =
  | { kind: "read-error"; scores: Scores }
  | { kind: "write-error"; rawAtFailure: string | null; scores: Scores };

let cache: ScoreCache = { initialized: false };
let fallback: StorageFallback | null = null;
const listeners = new Set<() => void>();

function isValidCount(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0
  );
}

function parseScores(raw: string | null): Scores {
  if (raw === null) {
    return ZERO_SCORES;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return ZERO_SCORES;
    }

    const candidate = parsed as Record<string, unknown>;
    if (
      isValidCount(candidate.xWins) &&
      isValidCount(candidate.oWins) &&
      isValidCount(candidate.draws)
    ) {
      return {
        xWins: candidate.xWins,
        oWins: candidate.oWins,
        draws: candidate.draws,
      };
    }

    return ZERO_SCORES;
  } catch {
    return ZERO_SCORES;
  }
}

export function getServerScoresSnapshot(): Scores {
  return ZERO_SCORES;
}

export function readScoresSnapshot(): Scores {
  if (typeof window === "undefined") {
    return ZERO_SCORES;
  }

  let raw: string | null;
  try {
    raw = window.localStorage.getItem(SCORE_STORAGE_KEY);
  } catch {
    return fallback?.scores ?? ZERO_SCORES;
  }

  if (fallback?.kind === "write-error" && raw === fallback.rawAtFailure) {
    return fallback.scores;
  }

  if (fallback !== null) {
    fallback = null;
  }

  if (cache.initialized && raw === cache.raw) {
    return cache.scores;
  }

  const scores = parseScores(raw);
  cache = { initialized: true, raw, scores };
  return scores;
}

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export function writeScores(scores: Scores): void {
  if (typeof window === "undefined") {
    return;
  }

  const raw = JSON.stringify(scores);

  try {
    window.localStorage.setItem(SCORE_STORAGE_KEY, raw);
    cache = { initialized: true, raw, scores };

    try {
      window.localStorage.getItem(SCORE_STORAGE_KEY);
      fallback = null;
    } catch {
      fallback = { kind: "read-error", scores };
    }
  } catch {
    let rawAtFailure: string | null;
    try {
      rawAtFailure = window.localStorage.getItem(SCORE_STORAGE_KEY);
    } catch {
      fallback = { kind: "read-error", scores };
      emitChange();
      return;
    }
    fallback = { kind: "write-error", rawAtFailure, scores };
  }

  emitChange();
}

export function subscribeScores(listener: () => void): () => void {
  listeners.add(listener);

  function handleStorage(event: StorageEvent) {
    if (event.key === SCORE_STORAGE_KEY || event.key === null) {
      cache = { initialized: false };
      fallback = null;
      listener();
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      cache = { initialized: false };
      fallback = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}
