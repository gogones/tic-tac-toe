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

let cachedRaw: string | null | undefined;
let cachedScores: Scores = ZERO_SCORES;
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
    return ZERO_SCORES;
  }

  if (raw === cachedRaw) {
    return cachedScores;
  }

  cachedRaw = raw;
  cachedScores = parseScores(raw);
  return cachedScores;
}

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export function writeScores(scores: Scores): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const raw = JSON.stringify(scores);
    window.localStorage.setItem(SCORE_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedScores = scores;
    emitChange();
    return true;
  } catch {
    return false;
  }
}

export function subscribeScores(listener: () => void): () => void {
  listeners.add(listener);

  function handleStorage(event: StorageEvent) {
    if (event.key === SCORE_STORAGE_KEY || event.key === null) {
      cachedRaw = undefined;
      listener();
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}
