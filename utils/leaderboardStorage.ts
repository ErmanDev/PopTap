import AsyncStorage from "@react-native-async-storage/async-storage";

export type LeaderboardEntry = {
  name: string;
  score: number;
  at: number;
};

const LEADERBOARD_KEY = "poptap_leaderboard";
const MAX_ENTRIES = 100;

function sortEntries(list: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...list].sort((a, b) => b.score - a.score || b.at - a.at).slice(0, MAX_ENTRIES);
}

export async function loadLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const out: LeaderboardEntry[] = [];
    for (const row of parsed) {
      if (
        row &&
        typeof row === "object" &&
        typeof (row as LeaderboardEntry).name === "string" &&
        typeof (row as LeaderboardEntry).score === "number" &&
        typeof (row as LeaderboardEntry).at === "number"
      ) {
        out.push(row as LeaderboardEntry);
      }
    }
    return sortEntries(out);
  } catch {
    return [];
  }
}

/** Append a run to the leaderboard (device-local, no sign-in). */
export async function appendLeaderboardEntry(entry: LeaderboardEntry): Promise<LeaderboardEntry[]> {
  const list = await loadLeaderboard();
  const next = sortEntries([...list, entry]);
  await AsyncStorage.setItem(LEADERBOARD_KEY, JSON.stringify(next));
  return next;
}

/** Strip control chars and cap length while typing (no trim). */
export function normalizePlayerNameInput(raw: string): string {
  return raw.replace(/[\n\r\t]/g, "").slice(0, 20);
}

/** Final name before save / validation. */
export function sanitizePlayerName(raw: string): string {
  return normalizePlayerNameInput(raw).trim();
}
