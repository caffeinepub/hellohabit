import type { ActivityEntry } from "../backend.d";

/** Convert nanosecond timestamp to JS Date */
export function nsToDate(ns: bigint): Date {
  return new Date(Number(ns / 1_000_000n));
}

/** Get today's date as YYYY-MM-DD string */
export function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Format a date to YYYY-MM-DD */
export function dateToString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Get nanosecond timestamp for a given Date */
export function dateToNs(date: Date): bigint {
  return BigInt(date.getTime()) * 1_000_000n;
}

/** Get current time as nanoseconds */
export function nowNs(): bigint {
  return BigInt(Date.now()) * 1_000_000n;
}

/** Calculate streak from activity entries (consecutive days up to today) */
export function calculateStreak(entries: ActivityEntry[]): number {
  if (!entries.length) return 0;

  const daysWithActivity = new Set(
    entries.map((e) => dateToString(nsToDate(e.date))),
  );

  let streak = 0;
  const date = new Date();

  // Check today first, then go backwards
  while (true) {
    const dayStr = dateToString(date);
    if (daysWithActivity.has(dayStr)) {
      streak++;
      date.setDate(date.getDate() - 1);
    } else {
      // If today has no entry, start streak from yesterday
      if (streak === 0) {
        date.setDate(date.getDate() - 1);
        const yesterdayStr = dateToString(date);
        if (daysWithActivity.has(yesterdayStr)) {
          streak++;
          date.setDate(date.getDate() - 1);
          continue;
        }
      }
      break;
    }
  }

  return streak;
}

/** Check if a habit was completed today */
export function isCompletedToday(entries: ActivityEntry[]): boolean {
  const today = todayString();
  return entries.some((e) => dateToString(nsToDate(e.date)) === today);
}

/** Get days since last activity (for bad habits) */
export function daysSinceLastActivity(entries: ActivityEntry[]): number {
  if (!entries.length) return -1;

  const sorted = [...entries].sort((a, b) => Number(b.date - a.date));
  const lastDate = nsToDate(sorted[0].date);
  const now = new Date();
  const diff = now.getTime() - lastDate.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/** Format seconds into MM:SS or HH:MM:SS */
export function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Frequency label */
export function frequencyLabel(freq: bigint): string {
  switch (Number(freq)) {
    case 1:
      return "Daily";
    case 7:
      return "Weekly";
    case 30:
      return "Monthly";
    case 365:
      return "Yearly";
    default:
      return `Every ${freq} days`;
  }
}

/** Category colors */
export const categoryColors: Record<string, string> = {
  Fitness: "bg-chart-1/15 text-chart-1",
  Health: "bg-chart-2/15 text-chart-2",
  Productivity: "bg-chart-3/15 text-chart-3",
  Wellness: "bg-chart-4/15 text-chart-4",
  Mindfulness: "bg-chart-5/15 text-chart-5",
  Learning: "bg-chart-3/15 text-chart-3",
  Social: "bg-chart-5/15 text-chart-5",
  Other: "bg-muted text-muted-foreground",
};

export function getCategoryColor(category: string): string {
  return categoryColors[category] || "bg-muted text-muted-foreground";
}

export const COMMON_EMOJIS = [
  "🏃",
  "💪",
  "🧘",
  "🚴",
  "🏊",
  "⚽",
  "🎯",
  "📚",
  "✍️",
  "🎨",
  "🎵",
  "🥗",
  "💧",
  "🌙",
  "☀️",
  "🦷",
  "🧹",
  "🍎",
  "🥦",
  "🏋️",
  "🚶",
  "🧠",
  "💤",
  "🌿",
  "🫁",
  "💊",
  "🫧",
  "🛁",
  "🍵",
  "☕",
  "📝",
  "💻",
  "🎮",
  "📱",
  "🚭",
  "🚷",
  "🧩",
  "🌟",
  "💰",
  "🛒",
  "🎤",
  "🎭",
  "🌸",
  "🐾",
  "🌊",
  "🔥",
  "⚡",
  "🌱",
  "🦋",
  "❤️",
];

export const CATEGORIES = [
  "Fitness",
  "Health",
  "Productivity",
  "Wellness",
  "Mindfulness",
  "Learning",
  "Social",
  "Other",
];

export const GOAL_FREQUENCIES = [
  { label: "Daily", value: 1n },
  { label: "Weekly", value: 7n },
  { label: "Monthly", value: 30n },
  { label: "Yearly", value: 365n },
];
